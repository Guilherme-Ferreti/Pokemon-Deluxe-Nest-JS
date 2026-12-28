import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { eq } from 'drizzle-orm';
import type {
  BattleLogEntry,
  BattleSide,
  BattleState,
  Combatant,
} from '../../../common/schemas/battle-state.schema.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import type { BattleType } from '../../../common/types/battle-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import { battles } from '../../../database/schemas/battles.schema.js';
import {
  type Species,
  species,
} from '../../../database/schemas/species.schema.js';
import type { Transaction } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { ChosenPokemonNotInPartyException } from '../exceptions/chosen-pokemon-not-in-party.exception.js';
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
  pokemonIds?: string[];
  combatants?: Combatant[];
  healsAfter?: boolean;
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
    {
      type,
      opponents,
      pokemonIds,
      combatants,
      healsAfter = true,
      log,
      area,
      trainer,
    }: BattleSetup,
  ) {
    await this.pokemonService.lockOwner(tx, userId);
    await this.battleOngoingService.ensureNoBattleIsOngoing(tx, userId);

    const playerSide = createSide(
      combatants ?? (await this.createPartyCombatants(tx, userId, pokemonIds)),
    );
    const leadName = await this.getLeadName(tx, playerSide);

    const [{ id }] = await tx
      .insert(battles)
      .values({
        userId,
        type,
        state: {
          turn: 1,
          playerSide,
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
          healsAfter,
        },
      })
      .returning({ id: battles.id });

    return id;
  }

  private async getLeadName(
    tx: Transaction,
    { combatants, activeIndex }: BattleSide,
  ) {
    const { speciesId, isShiny } = combatants[activeIndex];
    const [{ name }] = await tx
      .select({ name: species.name })
      .from(species)
      .where(eq(species.id, speciesId));

    return displayName(name, isShiny);
  }

  private async createPartyCombatants(
    tx: Transaction,
    userId: string,
    pokemonIds?: string[],
  ) {
    const party = await this.listBattlers(tx, userId, pokemonIds);

    if (party.length === 0) throw new EmptyPartyException();

    return party.map(({ id, activePokemonMoves, ...member }) =>
      createCombatant(
        {
          ...member,
          pokemonId: id,
          moveIds: activePokemonMoves.map(({ moveId }) => moveId),
        },
        this.game.pokemon,
      ),
    );
  }

  private async listBattlers(
    tx: Transaction,
    userId: string,
    pokemonIds?: string[],
  ) {
    const party = await this.listPartyMembers(tx, userId);

    if (!pokemonIds) return party;

    return pokemonIds.map((pokemonId) => {
      const chosen = party.find(({ id }) => id === pokemonId);

      if (!chosen) throw new ChosenPokemonNotInPartyException();

      return chosen;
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
