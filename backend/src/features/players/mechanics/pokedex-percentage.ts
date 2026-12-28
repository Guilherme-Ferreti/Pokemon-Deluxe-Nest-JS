export function pokedexPercentage({
  pokedexCount,
  speciesCount,
}: {
  pokedexCount: number;
  speciesCount: number;
}): number {
  if (speciesCount === 0) return 0;

  return Math.round((pokedexCount / speciesCount) * 100);
}
