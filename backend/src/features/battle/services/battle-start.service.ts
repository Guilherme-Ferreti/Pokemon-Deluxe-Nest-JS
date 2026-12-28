import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import type {
  BattleLogEntry,
  BattleState,
} from '../../../common/schemas/battle-state.schema.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import type { BattleType } from '../../../common/types/battle-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import type { Species } from '../../../database/schemas/species.schema.js';
import type { Transaction } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { EmptyPartyException } from '../exceptions/empty-party.exception.js';
import {
  type CombatantInput,
  createCombatant,
  createSide,
} from '../mechanics/combatants.js';
import { BattleOngoingService } from './battle-ongoing.service.js';

export interface Opponent extends Omit<
  CombatantInput,
  'pokemonId' | 'species'
> {
  species: Pick<Species, 'id' | 'name' | 'types'>;
}

interface BattleSetup extends Pick<BattleState, 'area' | 'trainer'> {
  type: BattleType;
  opponents: Opponent[];
  log: Pick<BattleLogEntry, 'kind' | 'text'>[];
}

@Injectable()
export class BattleStartService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async startBattle(
    tx: Transaction,
    userId: string,
    { type, opponents, log, area, trainer }: BattleSetup,
  ) {
    await this.pokemonService.lockOwner(tx, userId);
    await this.battleOngoingService.ensureNoBattleIsOngoing(tx, userId);

    const party = await this.listPartyMembers(tx, userId);

    if (party.length === 0) throw new EmptyPartyException();

    const [lead] = party;
    const leadName = displayName(lead.species.name, lead.isShiny);

    await tx.insert(battles).values({
      userId,
      type,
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
        opponentSide: createSide(
          opponents.map((opponent) =>
            createCombatant(
              { ...opponent, pokemonId: null },
              this.game.pokemon,
            ),
          ),
        ),
        isAwaitingSendOut: false,
        log: [
          ...log,
          { kind: BattleLogKind.Event, text: `Go! ${leadName}!` },
        ].map((entry) => ({ ...entry, turn: 0, moveName: null })),
        experienceGains: [],
        area,
        caughtPokemonId: null,
        trainer,
        healsAfter: true,
      },
    });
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
