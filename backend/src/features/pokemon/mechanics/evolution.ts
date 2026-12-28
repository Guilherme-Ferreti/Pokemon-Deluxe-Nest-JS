import type { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';

interface EvolutionRequirements {
  minLevel: number | null;
  gender: PokemonGender | null;
  evolutionItem: { id: string; name: string } | null;
}

/** What the Pokémon still needs to evolve, or null when it can. */
export function unmetEvolutionRequirement(
  pokemon: { level: number; gender: PokemonGender },
  { minLevel, gender, evolutionItem }: EvolutionRequirements,
  ownedItemIds: string[],
) {
  if (gender !== null && pokemon.gender !== gender) {
    return `Needs a ${gender} Pokémon`;
  }

  if (minLevel !== null && pokemon.level < minLevel) {
    return `Needs level ${minLevel}`;
  }

  if (evolutionItem && !ownedItemIds.includes(evolutionItem.id)) {
    const article = /^[aeiou]/i.test(evolutionItem.name) ? 'an' : 'a';

    return `Needs ${article} ${evolutionItem.name}`;
  }

  return null;
}
