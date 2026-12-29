import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import gameConfig from '../../../../config/game.config.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import type { Database } from '../../../../database/types.js';
import { BattleTowerRunService } from '../../../battle/services/battle-tower-run.service.js';
import { tmName } from '../../../inventory/mechanics/tm.js';
import { BOOST_STONE_SLUG } from '../../../inventory/utils/special-item-slugs.js';
import { boostFailureChance } from '../../../pokemon/mechanics/boost-stones.js';
import { unmetEvolutionRequirement } from '../../../pokemon/mechanics/evolution.js';
import { experienceProgress } from '../../../pokemon/mechanics/experience.js';
import { describeStats } from '../../../pokemon/mechanics/stats.js';
import { isTmLevelTooLow } from '../../mechanics/tm-level.js';
import { GetPokemonQuery } from './get-pokemon.query.js';

type PokemonRecord = NonNullable<
  Awaited<ReturnType<GetPokemonHandler['findPokemon']>>
>;

type OwnedItem = Awaited<
  ReturnType<GetPokemonHandler['listOwnedItems']>
>[number];

const MOVE_COLUMNS = {
  id: true,
  name: true,
  type: true,
  power: true,
  isZMove: true,
  isDynamaxMove: true,
} as const;

@QueryHandler(GetPokemonQuery)
export class GetPokemonHandler implements IQueryHandler<GetPokemonQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async execute({ userId, pokemonId }: GetPokemonQuery) {
    const [record, ownedItems, partySize, idsInTowerRun] = await Promise.all([
      this.findPokemon(userId, pokemonId),
      this.listOwnedItems(userId),
      this.db.$count(
        pokemon,
        and(eq(pokemon.userId, userId), eq(pokemon.inParty, true)),
      ),
      this.battleTowerRunService.listPokemonIdsInRun(this.db, userId),
    ]);

    if (!record) throw new NotFoundException('Pokémon not found.');

    return {
      ...record,
      isLastInParty: record.inParty && partySize <= 1,
      isInTowerRun: idsInTowerRun.includes(record.id),
      experience: experienceProgress(record, this.game.pokemon),
      stats: describeStats(record, this.game.pokemon),
      knownMoves: this.listKnownMoves(record),
      maxActiveMoves: this.game.pokemon.maxActiveMoves,
      evolutionOptions: this.listEvolutionOptions(record, ownedItems),
      tms: this.listTms(record, ownedItems),
      boostStones: this.describeBoostStones(record, ownedItems),
    };
  }

  private findPokemon(userId: string, pokemonId: string) {
    return this.db.query.pokemon.findFirst({
      columns: {
        id: true,
        gender: true,
        isShiny: true,
        level: true,
        boost: true,
        experience: true,
        caughtAt: true,
        isLocked: true,
        isOnTradeHold: true,
        inParty: true,
      },
      where: { id: pokemonId, userId },
      with: {
        species: {
          columns: {
            slug: true,
            name: true,
            types: true,
            sprites: true,
            portraits: true,
          },
          with: {
            evolutions: {
              columns: { id: true, minLevel: true, gender: true },
              with: {
                into: { columns: { name: true, portraits: true } },
                evolutionItem: {
                  columns: { id: true, name: true, sprite: true },
                },
              },
            },
          },
        },
        pokeball: { columns: { name: true, sprite: true } },
        openListing: { columns: { id: true } },
        pokemonMoves: {
          columns: { slot: true },
          with: { move: { columns: MOVE_COLUMNS } },
        },
      },
    });
  }

  private listOwnedItems(userId: string) {
    return this.db.query.inventoryItems.findMany({
      columns: { itemId: true, quantity: true },
      where: { userId, quantity: { gt: 0 } },
      with: {
        tm: { columns: { ...MOVE_COLUMNS, tmCode: true } },
        specialItem: { columns: { slug: true } },
      },
    });
  }

  private listKnownMoves({ species, pokemonMoves }: PokemonRecord) {
    return pokemonMoves
      .map(({ slot, move }) => ({
        ...move,
        slot,
        hasStab: move.power !== null && species.types.includes(move.type),
      }))
      .toSorted((a, b) => a.name.localeCompare(b.name));
  }

  private listEvolutionOptions(record: PokemonRecord, ownedItems: OwnedItem[]) {
    const ownedItemIds = ownedItems.map(({ itemId }) => itemId);

    return record.species.evolutions
      .toSorted((a, b) => a.into.name.localeCompare(b.into.name))
      .map((evolution) => ({
        ...evolution,
        isAllowed:
          unmetEvolutionRequirement(record, evolution, ownedItemIds) === null,
      }));
  }

  private listTms(record: PokemonRecord, ownedItems: OwnedItem[]) {
    const { maxLevel } = this.game.pokemon;
    const knownMoveIds = record.pokemonMoves.map(({ move }) => move.id);

    return ownedItems
      .flatMap(({ tm, quantity }) => (tm ? [{ ...tm, quantity }] : []))
      .toSorted((a, b) => a.tmCode.localeCompare(b.tmCode))
      .map((tm) => ({
        ...tm,
        tmName: tmName(tm),
        isKnown: knownMoveIds.includes(tm.id),
        isLevelTooLow: isTmLevelTooLow(tm, record.level, maxLevel),
      }));
  }

  private describeBoostStones(
    { boost }: PokemonRecord,
    ownedItems: OwnedItem[],
  ) {
    const { maxBoost } = this.game.pokemon;
    const stones = ownedItems.find(
      ({ specialItem }) => specialItem?.slug === BOOST_STONE_SLUG,
    );

    return {
      quantity: stones?.quantity ?? 0,
      failureChance: boostFailureChance(boost, {
        maxBoost,
        ...this.game.boost,
      }),
      maxBoost,
    };
  }
}
