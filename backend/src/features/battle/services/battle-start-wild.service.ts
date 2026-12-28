import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, eq } from 'drizzle-orm';
import type { Area } from '../../../common/types/area.enum.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import type { Pokemon } from '../../../database/schemas/pokemon.schema.js';
import type { Species } from '../../../database/schemas/species.schema.js';
import type { Transaction } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { BattleAlreadyInProgressException } from '../exceptions/battle-already-in-progress.exception.js';
import { EmptyPartyException } from '../exceptions/empty-party.exception.js';
import { createCombatant, createSide } from '../mechanics/combatants.js';

export interface WildPokemon extends Pick<
  Pokemon,
  'level' | 'gender' | 'isShiny'
> {
  species: Pick<Species, 'id' | 'name' | 'types'>;
}

@Injectable()
export class BattleStartWildService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
  ) {}

  async startWildBattle(
    tx: Transaction,
    userId: string,
    wildPokemon: WildPokemon,
    area: Area,
  ) {
    await this.pokemonService.lockOwner(tx, userId);
    await this.ensureNoBattleIsOngoing(tx, userId);

    const party = await this.listPartyMembers(tx, userId);

    if (party.length === 0) throw new EmptyPartyException();

    const [{ species: leadSpecies, isShiny: isLeadShiny }] = party;
    const wildName = displayName(wildPokemon.species.name, wildPokemon.isShiny);
    const leadName = displayName(leadSpecies.name, isLeadShiny);

    await tx.insert(battles).values({
      userId,
      type: BattleType.Wild,
      state: {
        turn: 1,
        playerSide: createSide(
          party.map(({ id, activePokemonMoves, ...member }) =>
            createCombatant(
              {
                ...member,
                pokemonId: id,
                moveIds: activePokemonMoves.map(({ moveId }) => moveId),
              },
              this.game.pokemon,
            ),
          ),
        ),
        opponentSide: createSide([
          createCombatant(
            {
              ...wildPokemon,
              pokemonId: null,
              boost: 0,
              moveIds: await this.pokemonService.listStartingMoveIds(
                tx,
                wildPokemon.species.id,
              ),
            },
            this.game.pokemon,
          ),
        ]),
        isAwaitingSendOut: false,
        log: [
          {
            turn: 0,
            kind: BattleLogKind.Info,
            text: `A wild ${wildName} appeared!`,
            moveName: null,
          },
          {
            turn: 0,
            kind: BattleLogKind.Event,
            text: `Go! ${leadName}!`,
            moveName: null,
          },
        ],
        experienceGains: [],
        area,
        caughtPokemonId: null,
        trainer: null,
        healsAfter: true,
      },
    });
  }

  private async ensureNoBattleIsOngoing(tx: Transaction, userId: string) {
    const ongoing = await tx.$count(
      battles,
      and(eq(battles.userId, userId), eq(battles.status, BattleStatus.Ongoing)),
    );

    if (ongoing > 0) throw new BattleAlreadyInProgressException();
  }

  private listPartyMembers(tx: Transaction, userId: string) {
    return tx.query.pokemon.findMany({
      columns: {
        id: true,
        level: true,
        boost: true,
        isShiny: true,
        gender: true,
      },
      with: {
        species: { columns: { id: true, name: true, types: true } },
        activePokemonMoves: {
          columns: { moveId: true },
          orderBy: { slot: 'asc' },
        },
      },
      where: { userId, inParty: true },
      orderBy: { partyPosition: 'asc' },
    });
  }
}
