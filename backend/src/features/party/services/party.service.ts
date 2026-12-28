import { Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq } from 'drizzle-orm';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Transaction } from '../../../database/types.js';
import { PokemonOnTradeHoldException } from '../../pokemon/exceptions/pokemon-on-trade-hold.exception.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { PokemonAlreadyInPartyException } from '../exceptions/pokemon-already-in-party.exception.js';
import { PokemonNotInPartyException } from '../exceptions/pokemon-not-in-party.exception.js';

@Injectable()
export class PartyService {
  constructor(private readonly pokemonService: PokemonService) {}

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

  async getJoiningPokemon(tx: Transaction, userId: string, pokemonId: string) {
    const joining = await this.getPokemon(tx, userId, pokemonId);

    if (joining.isOnTradeHold) {
      throw new PokemonOnTradeHoldException(joining.name);
    }

    if (joining.partyPosition !== null) {
      throw new PokemonAlreadyInPartyException(joining.name);
    }

    return joining;
  }

  async getLeavingPokemon(tx: Transaction, userId: string, pokemonId: string) {
    const { id, name, partyPosition } = await this.getPokemon(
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

  private async getPokemon(tx: Transaction, userId: string, pokemonId: string) {
    const [owned] = await tx
      .select({
        id: pokemon.id,
        speciesName: species.name,
        isShiny: pokemon.isShiny,
        isOnTradeHold: pokemon.isOnTradeHold,
        partyPosition: pokemon.partyPosition,
      })
      .from(pokemon)
      .innerJoin(species, eq(species.id, pokemon.speciesId))
      .where(and(eq(pokemon.id, pokemonId), eq(pokemon.userId, userId)));

    if (!owned) throw new NotFoundException('Pokémon not found.');

    return { ...owned, name: displayName(owned.speciesName, owned.isShiny) };
  }
}
