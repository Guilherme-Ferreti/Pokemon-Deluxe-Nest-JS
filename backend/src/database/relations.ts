import { defineRelations } from 'drizzle-orm';
import { ListingStatus } from '../common/types/listing-status.enum.js';
import { OfferStatus } from '../common/types/offer-status.enum.js';
import { species } from './schemas/species.schema.js';
import { speciesEvolutions } from './schemas/species-evolutions.schema.js';
import { evolutionItems } from './schemas/evolutions-items.schema.js';
import { moves } from './schemas/moves.schema.js';
import { speciesBaseMoves } from './schemas/species-base-moves.schema.js';
import { pokeballs } from './schemas/pokeballs.schema.js';
import { pokemon } from './schemas/pokemon.schema.js';
import { pokemonMoves } from './schemas/pokemon-moves.schema.js';
import { users } from './schemas/users.schema.js';
import { sessions } from './schemas/sessions.schema.js';
import { inventoryItems } from './schemas/inventory-items.schema.js';
import { incubations } from './schemas/incubations.schema.js';
import { specialItems } from './schemas/special-items.schema.js';
import { tmRotations } from './schemas/tm-rotations.schema.js';
import { tradeListings } from './schemas/trade-listings.schema.js';
import { tradeOffers } from './schemas/trade-offers.schema.js';
import { tradeOfferPokemon } from './schemas/trade-offer-pokemon.schema.js';
import { tradeOfferItems } from './schemas/trade-offer-items.schema.js';
import { trainers } from './schemas/trainers.schema.js';
import { trainerPokemon } from './schemas/trainer-pokemon.schema.js';
import { trainerPokemonMoves } from './schemas/trainer-pokemon-moves.schema.js';
import { trainerVictories } from './schemas/trainer-victories.schema.js';
import { eliteFourRuns } from './schemas/elite-four-runs.schema.js';
import { towerRuns } from './schemas/tower-runs.schema.js';
import { battles } from './schemas/battles.schema.js';
import { userMissions } from './schemas/user-missions.schema.js';
import { notifications } from './schemas/notifications.schema.js';
import { captureFeedEntries } from './schemas/capture-feed-entries.schema.js';
import { encounters } from './schemas/encounters.schema.js';

export const relations = defineRelations(
  {
    species,
    speciesEvolutions,
    evolutionItems,
    moves,
    speciesBaseMoves,
    pokeballs,
    users,
    sessions,
    pokemon,
    pokemonMoves,
    inventoryItems,
    specialItems,
    incubations,
    tmRotations,
    tradeListings,
    tradeOffers,
    tradeOfferPokemon,
    tradeOfferItems,
    trainers,
    trainerPokemon,
    trainerPokemonMoves,
    trainerVictories,
    battles,
    eliteFourRuns,
    towerRuns,
    userMissions,
    encounters,
    captureFeedEntries,
    notifications,
  },
  (r) => ({
    species: {
      evolutions: r.many.speciesEvolutions({
        from: r.species.id,
        to: r.speciesEvolutions.fromSpeciesId,
      }),
      previousEvolutions: r.many.speciesEvolutions({
        from: r.species.id,
        to: r.speciesEvolutions.intoSpeciesId,
      }),
      baseMoves: r.many.moves({
        from: r.species.id.through(r.speciesBaseMoves.speciesId),
        to: r.moves.id.through(r.speciesBaseMoves.moveId),
      }),
    },
    moves: {
      baseMoveOfSpecies: r.many.species({
        from: r.moves.id.through(r.speciesBaseMoves.moveId),
        to: r.species.id.through(r.speciesBaseMoves.speciesId),
      }),
    },
    speciesEvolutions: {
      from: r.one.species({
        from: r.speciesEvolutions.fromSpeciesId,
        to: r.species.id,
        optional: false,
      }),
      into: r.one.species({
        from: r.speciesEvolutions.intoSpeciesId,
        to: r.species.id,
        optional: false,
      }),
      evolutionItem: r.one.evolutionItems({
        from: r.speciesEvolutions.evolutionItemId,
        to: r.evolutionItems.id,
        optional: true,
      }),
    },
    users: {
      pokemon: r.many.pokemon({
        from: r.users.id,
        to: r.pokemon.userId,
      }),
      inventoryItems: r.many.inventoryItems({
        from: r.users.id,
        to: r.inventoryItems.userId,
      }),
      incubations: r.many.incubations({
        from: r.users.id,
        to: r.incubations.userId,
      }),
      sessions: r.many.sessions({
        from: r.users.id,
        to: r.sessions.userId,
      }),
    },
    sessions: {
      user: r.one.users({
        from: r.sessions.userId,
        to: r.users.id,
        optional: false,
      }),
    },
    pokemon: {
      user: r.one.users({
        from: r.pokemon.userId,
        to: r.users.id,
        optional: false,
      }),
      originalUser: r.one.users({
        from: r.pokemon.originalUserId,
        to: r.users.id,
        optional: true,
      }),
      species: r.one.species({
        from: r.pokemon.speciesId,
        to: r.species.id,
        optional: false,
      }),
      pokeball: r.one.pokeballs({
        from: r.pokemon.pokeballId,
        to: r.pokeballs.id,
        optional: false,
      }),
      pokemonMoves: r.many.pokemonMoves({
        from: r.pokemon.id,
        to: r.pokemonMoves.pokemonId,
      }),
      activePokemonMoves: r.many.pokemonMoves({
        from: r.pokemon.id,
        to: r.pokemonMoves.pokemonId,
        where: { slot: { isNotNull: true } },
      }),
      openListing: r.one.tradeListings({
        from: r.pokemon.id,
        to: r.tradeListings.pokemonId,
        where: { status: ListingStatus.Open },
        optional: true,
      }),
    },
    pokemonMoves: {
      pokemon: r.one.pokemon({
        from: r.pokemonMoves.pokemonId,
        to: r.pokemon.id,
        optional: false,
      }),
      move: r.one.moves({
        from: r.pokemonMoves.moveId,
        to: r.moves.id,
        optional: false,
      }),
    },
    inventoryItems: {
      user: r.one.users({
        from: r.inventoryItems.userId,
        to: r.users.id,
        optional: false,
      }),
      pokeball: r.one.pokeballs({
        from: r.inventoryItems.itemId,
        to: r.pokeballs.id,
        optional: true,
      }),
      evolutionItem: r.one.evolutionItems({
        from: r.inventoryItems.itemId,
        to: r.evolutionItems.id,
        optional: true,
      }),
      tm: r.one.moves({
        from: r.inventoryItems.itemId,
        to: r.moves.id,
        optional: true,
      }),
      specialItem: r.one.specialItems({
        from: r.inventoryItems.itemId,
        to: r.specialItems.id,
        optional: true,
      }),
    },
    incubations: {
      user: r.one.users({
        from: r.incubations.userId,
        to: r.users.id,
        optional: false,
      }),
      species: r.one.species({
        from: r.incubations.speciesId,
        to: r.species.id,
        optional: false,
      }),
    },
    trainers: {
      team: r.many.trainerPokemon({
        from: r.trainers.id,
        to: r.trainerPokemon.trainerId,
      }),
    },
    trainerPokemon: {
      species: r.one.species({
        from: r.trainerPokemon.speciesId,
        to: r.species.id,
        optional: false,
      }),
      moves: r.many.trainerPokemonMoves({
        from: r.trainerPokemon.id,
        to: r.trainerPokemonMoves.trainerPokemonId,
      }),
    },
    encounters: {
      user: r.one.users({
        from: r.encounters.userId,
        to: r.users.id,
        optional: false,
      }),
      species: r.one.species({
        from: r.encounters.speciesId,
        to: r.species.id,
        optional: true,
      }),
    },
    tradeListings: {
      user: r.one.users({
        from: r.tradeListings.userId,
        to: r.users.id,
        optional: false,
      }),
      pokemon: r.one.pokemon({
        from: r.tradeListings.pokemonId,
        to: r.pokemon.id,
        optional: false,
      }),
      offers: r.many.tradeOffers({
        from: r.tradeListings.id,
        to: r.tradeOffers.listingId,
      }),
      acceptedOffer: r.one.tradeOffers({
        from: r.tradeListings.id,
        to: r.tradeOffers.listingId,
        where: { status: OfferStatus.Accepted },
        optional: true,
      }),
    },
    tradeOffers: {
      listing: r.one.tradeListings({
        from: r.tradeOffers.listingId,
        to: r.tradeListings.id,
        optional: false,
      }),
      user: r.one.users({
        from: r.tradeOffers.userId,
        to: r.users.id,
        optional: false,
      }),
      pokemon: r.many.pokemon({
        from: r.tradeOffers.id.through(r.tradeOfferPokemon.offerId),
        to: r.pokemon.id.through(r.tradeOfferPokemon.pokemonId),
      }),
      items: r.many.tradeOfferItems({
        from: r.tradeOffers.id,
        to: r.tradeOfferItems.offerId,
      }),
    },
    tradeOfferItems: {
      pokeball: r.one.pokeballs({
        from: r.tradeOfferItems.itemId,
        to: r.pokeballs.id,
        optional: true,
      }),
      evolutionItem: r.one.evolutionItems({
        from: r.tradeOfferItems.itemId,
        to: r.evolutionItems.id,
        optional: true,
      }),
      tm: r.one.moves({
        from: r.tradeOfferItems.itemId,
        to: r.moves.id,
        optional: true,
      }),
      specialItem: r.one.specialItems({
        from: r.tradeOfferItems.itemId,
        to: r.specialItems.id,
        optional: true,
      }),
    },
  }),
);
