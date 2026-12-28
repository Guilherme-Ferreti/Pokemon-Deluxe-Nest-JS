import {
  pokemonTypeLabels,
  toOptions,
  type PokemonType,
} from '@/shared/lib/labels';

/** The types that at least one of the moves has. */
export function toPresentTypeOptions(moves: { type: PokemonType }[]) {
  const presentTypes = new Set(moves.map(({ type }) => type));

  return toOptions(pokemonTypeLabels).filter(({ value }) =>
    presentTypes.has(value),
  );
}
