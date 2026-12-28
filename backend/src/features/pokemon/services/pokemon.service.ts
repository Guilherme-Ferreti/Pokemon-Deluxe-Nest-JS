import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, asc, count, eq, max } from 'drizzle-orm';
import type { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';
import gameConfig from '../../../config/game.config.js';
import { moves } from '../../../database/schemas/moves.schema.js';
import { pokemonMoves } from '../../../database/schemas/pokemon-moves.schema.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import { speciesBaseMoves } from '../../../database/schemas/species-base-moves.schema.js';
import {
  type Species,
  species,
} from '../../../database/schemas/species.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Transaction } from '../../../database/types.js';
import { BoxFullException } from '../exceptions/box-full.exception.js';
import { PokemonOnTradeHoldException } from '../exceptions/pokemon-on-trade-hold.exception.js';
import { displayName } from '../mechanics/appearance.js';
import { isGenderPossible } from '../mechanics/gender.js';

export interface CreatePokemonInput {
  ownerId: string;
  species: Pick<Species, 'id' | 'genderRate'>;
  pokeballId: string;
  level: number;
  gender: PokemonGender;
  isShiny: boolean;
  joinPartyIfRoom?: boolean;
}

@Injectable()
export class PokemonService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async create(tx: Transaction, input: CreatePokemonInput) {
    this.ensureInputIsValid(input);

    await this.lockOwner(tx, input.ownerId);
    await this.ensureBoxHasRoom(tx, input.ownerId);

    const partyPosition = input.joinPartyIfRoom
      ? await this.nextPartyPosition(tx, input.ownerId)
      : null;

    const [created] = await tx
      .insert(pokemon)
      .values({
        userId: input.ownerId,
        originalUserId: input.ownerId,
        speciesId: input.species.id,
        pokeballId: input.pokeballId,
        level: input.level,
        experience: input.level * this.game.pokemon.experiencePerLevel,
        gender: input.gender,
        isShiny: input.isShiny,
        inParty: partyPosition !== null,
        partyPosition,
        caughtAt: new Date(),
      })
      .returning();

    await this.addBaseMoves(tx, created.id, input.species.id);

    return created;
  }

  private ensureInputIsValid({ level, species, gender }: CreatePokemonInput) {
    const { maxLevel } = this.game.pokemon;

    if (level < 1 || level > maxLevel) {
      throw new RangeError(`The level must be between 1 and ${maxLevel}.`);
    }

    if (!isGenderPossible(species.genderRate, gender)) {
      throw new RangeError(`The species can't be ${gender}.`);
    }
  }

  async lockPokemon(tx: Transaction, userId: string, pokemonId: string) {
    const [owned] = await tx
      .select({
        id: pokemon.id,
        speciesId: pokemon.speciesId,
        level: pokemon.level,
        boost: pokemon.boost,
        gender: pokemon.gender,
        isShiny: pokemon.isShiny,
        isLocked: pokemon.isLocked,
        isOnTradeHold: pokemon.isOnTradeHold,
        partyPosition: pokemon.partyPosition,
      })
      .from(pokemon)
      .where(and(eq(pokemon.id, pokemonId), eq(pokemon.userId, userId)))
      .for('update');

    if (!owned) throw new NotFoundException('Pokémon not found.');

    // Joined to the locked query, a species changed meanwhile would hide the row.
    const [{ name }] = await tx
      .select({ name: species.name })
      .from(species)
      .where(eq(species.id, owned.speciesId));

    return { ...owned, name: displayName(name, owned.isShiny) };
  }

  async lockPokemonNotOnTradeHold(
    tx: Transaction,
    userId: string,
    pokemonId: string,
  ) {
    const owned = await this.lockPokemon(tx, userId, pokemonId);

    if (owned.isOnTradeHold) throw new PokemonOnTradeHoldException(owned.name);

    return owned;
  }

  listKnownMoves(tx: Transaction, pokemonId: string) {
    return tx
      .select({ moveId: pokemonMoves.moveId, slot: pokemonMoves.slot })
      .from(pokemonMoves)
      .where(eq(pokemonMoves.pokemonId, pokemonId));
  }

  async listStartingMoveIds(tx: Transaction, speciesId: string) {
    const baseMoves = await tx
      .select({ id: moves.id })
      .from(speciesBaseMoves)
      .innerJoin(moves, eq(moves.id, speciesBaseMoves.moveId))
      .where(eq(speciesBaseMoves.speciesId, speciesId))
      .orderBy(asc(moves.name))
      .limit(this.game.pokemon.maxActiveMoves);

    return baseMoves.map(({ id }) => id);
  }

  async lockOwner(tx: Transaction, ownerId: string) {
    const [owner] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, ownerId))
      .for('update');

    if (!owner) throw new Error(`User ${ownerId} does not exist.`);
  }

  private async ensureBoxHasRoom(tx: Transaction, ownerId: string) {
    const owned = await tx.$count(pokemon, eq(pokemon.userId, ownerId));

    if (owned >= this.game.user.maxBoxSize) throw new BoxFullException();
  }

  private async nextPartyPosition(tx: Transaction, ownerId: string) {
    const [party] = await tx
      .select({ size: count(), last: max(pokemon.partyPosition) })
      .from(pokemon)
      .where(and(eq(pokemon.userId, ownerId), eq(pokemon.inParty, true)));

    return party.size < this.game.user.maxPartySize
      ? (party.last ?? 0) + 1
      : null;
  }

  private async addBaseMoves(
    tx: Transaction,
    pokemonId: string,
    speciesId: string,
  ) {
    const moveIds = await this.listStartingMoveIds(tx, speciesId);

    if (moveIds.length === 0) return;

    await tx.insert(pokemonMoves).values(
      moveIds.map((moveId, index) => ({
        pokemonId,
        moveId,
        slot: index + 1,
      })),
    );
  }
}
