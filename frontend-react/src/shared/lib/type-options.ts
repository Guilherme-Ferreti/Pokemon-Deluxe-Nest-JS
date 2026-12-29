import {
  pokemonTypeLabels,
  toOptions,
  type PokemonType,
} from '@/shared/lib/labels';

/** An option for each type that is in the list. */
export function toPresentTypeOptions(types: PokemonType[]) {
  const presentTypes = new Set(types);

  return toOptions(pokemonTypeLabels).filter(({ value }) =>
    presentTypes.has(value),
  );
}
