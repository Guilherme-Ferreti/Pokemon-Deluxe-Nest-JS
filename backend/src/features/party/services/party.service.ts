import { Injectable } from '@nestjs/common';
import { and, asc, eq, gt, sql } from 'drizzle-orm';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import type { Transaction } from '../../../database/types.js';
import { BattleOngoingService } from '../../battle/services/battle-ongoing.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { PokemonAlreadyInPartyException } from '../exceptions/pokemon-already-in-party.exception.js';
import { PokemonNotInPartyException } from '../exceptions/pokemon-not-in-party.exception.js';

@Injectable()
export class PartyService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  /** Nobody else can change the party until the transaction ends. */
  async lockMemberIds(tx: Transaction, userId: string) {
    await this.pokemonService.lockOwner(tx, userId);

    const members = await tx
      .select({ id: pokemon.id })
      .from(pokemon)
      .where(and(eq(pokemon.userId, userId), eq(pokemon.inParty, true)))
      .orderBy(asc(pokemon.partyPosition));

    return members.map(({ id }) => id);
  }

  async lockMemberIdsOutsideBattle(tx: Transaction, userId: string) {
    const memberIds = await this.lockMemberIds(tx, userId);

    await this.battleOngoingService.ensureNoBattleIsOngoing(tx, userId);

    return memberIds;
  }

  async getJoiningPokemon(tx: Transaction, userId: string, pokemonId: string) {
    const joining = await this.pokemonService.lockPokemonNotOnTradeHold(
      tx,
      userId,
      pokemonId,
    );

    if (joining.partyPosition !== null) {
      throw new PokemonAlreadyInPartyException(joining.name);
    }

    return joining;
  }

  async getLeavingPokemon(tx: Transaction, userId: string, pokemonId: string) {
    const { id, name, partyPosition } = await this.pokemonService.lockPokemon(
      tx,
      userId,
      pokemonId,
    );

    if (partyPosition === null) throw new PokemonNotInPartyException(name);

    return { id, partyPosition };
  }

  async setPosition(
    tx: Transaction,
    pokemonId: string,
    partyPosition: number | null,
  ) {
    await tx
      .update(pokemon)
      .set({ inParty: partyPosition !== null, partyPosition })
      .where(eq(pokemon.id, pokemonId));
  }

  async closeGap(tx: Transaction, userId: string, position: number) {
    await tx
      .update(pokemon)
      .set({ partyPosition: sql`${pokemon.partyPosition} - 1` })
      .where(
        and(eq(pokemon.userId, userId), gt(pokemon.partyPosition, position)),
      );
  }
}
