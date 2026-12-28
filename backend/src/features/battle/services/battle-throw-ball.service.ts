import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import gameConfig from '../../../config/game.config.js';
import {
  type Pokeball,
  pokeballs,
} from '../../../database/schemas/pokeballs.schema.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import type { Species } from '../../../database/schemas/species.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { InventoryService } from '../../inventory/services/inventory.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { ensureBallCanBeThrown, throwBall } from '../engine/throw-ball.js';
import type { Turn } from '../engine/turn.js';
import { ballMultiplier, isGuaranteed } from '../mechanics/ball-multiplier.js';
import { catchChance, isNight } from '../mechanics/catch-chance.js';
import { Side } from '../types/side.enum.js';
import { BattleService } from './battle.service.js';

const MOON_STONE_SLUG = 'moon-stone';

type WildSpecies = Pick<
  Species,
  'id' | 'genderRate' | 'catchRate' | 'traits'
> & { evolvesWithMoonStone: boolean };

@Injectable()
export class BattleThrowBallService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleService: BattleService,
    private readonly inventoryService: InventoryService,
    private readonly pokemonService: PokemonService,
  ) {}

  async throwBall(userId: string, pokeballId: string) {
    const ball = await this.findBall(pokeballId);

    await this.battleService.play(userId, async (turn, tx) => {
      ensureBallCanBeThrown(turn);

      await this.pokemonService.lockOwner(tx, userId);
      await this.pokemonService.ensureBoxHasRoom(tx, userId);
      await this.inventoryService.removeItem(tx, {
        userId,
        itemType: InventoryItemType.Pokeball,
        itemId: ball.id,
        quantity: 1,
      });

      const species = await this.getWildSpecies(tx, turn);
      const chance = await this.catchChance(tx, userId, turn, ball, species);
      const status = throwBall(turn, ball.name, chance);

      if (status === BattleStatus.Caught) {
        await this.catchPokemon(tx, userId, turn, ball, species);
      }

      return status;
    });
  }

  private async findBall(pokeballId: string) {
    const [ball] = await this.db
      .select({
        id: pokeballs.id,
        slug: pokeballs.slug,
        name: pokeballs.name,
        catchRateMultiplier: pokeballs.catchRateMultiplier,
      })
      .from(pokeballs)
      .where(eq(pokeballs.id, pokeballId));

    if (!ball) throw new NotFoundException('Poké Ball not found.');

    return ball;
  }

  private async getWildSpecies(
    tx: Transaction,
    turn: Turn,
  ): Promise<WildSpecies> {
    const { speciesId } = turn.active(Side.Opponent);
    const species = await tx.query.species.findFirst({
      columns: { id: true, genderRate: true, catchRate: true, traits: true },
      with: {
        evolutions: {
          columns: { id: true },
          with: { evolutionItem: { columns: { slug: true } } },
        },
      },
      where: { id: speciesId },
    });

    if (!species) throw new Error(`Species ${speciesId} does not exist.`);

    const { evolutions, ...wildSpecies } = species;

    return {
      ...wildSpecies,
      evolvesWithMoonStone: evolutions.some(
        ({ evolutionItem }) => evolutionItem?.slug === MOON_STONE_SLUG,
      ),
    };
  }

  private async catchChance(
    tx: Transaction,
    userId: string,
    turn: Turn,
    ball: Pick<Pokeball, 'slug' | 'catchRateMultiplier'>,
    { id, catchRate, traits, evolvesWithMoonStone }: WildSpecies,
  ): Promise<number> {
    if (isGuaranteed(ball)) return 100;
    if (catchRate === null) throw new Error(`Species ${id} has no catch rate.`);

    const { catching } = this.game;
    const wild = turn.active(Side.Opponent);
    const { turn: turnNumber, area } = turn.state;

    const multiplier = ballMultiplier(
      ball,
      {
        turn: turnNumber,
        area,
        isNight: isNight(new Date(), catching),
        wild,
        active: turn.active(Side.Player),
        isUltraBeast: traits.includes(SpeciesTrait.UltraBeast),
        evolvesWithMoonStone,
        ownsSpecies: await this.ownsSpecies(tx, userId, id),
      },
      catching,
    );

    return catchChance(wild, catchRate, multiplier, catching);
  }

  private async ownsSpecies(
    tx: Transaction,
    userId: string,
    speciesId: string,
  ) {
    const owned = await tx.$count(
      pokemon,
      and(eq(pokemon.userId, userId), eq(pokemon.speciesId, speciesId)),
    );

    return owned > 0;
  }

  private async catchPokemon(
    tx: Transaction,
    userId: string,
    turn: Turn,
    ball: Pick<Pokeball, 'id'>,
    species: WildSpecies,
  ) {
    const { level, gender, isShiny } = turn.active(Side.Opponent);

    const { id } = await this.pokemonService.create(tx, {
      ownerId: userId,
      species,
      pokeballId: ball.id,
      level,
      gender,
      isShiny,
      joinPartyIfRoom: true,
    });

    turn.state.caughtPokemonId = id;
  }
}
