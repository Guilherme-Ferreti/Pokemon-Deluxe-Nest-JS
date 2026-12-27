import { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';
import type { SpeciesSprites } from '../../../common/types/species-sprites.js';

export const displayName = (speciesName: string, isShiny: boolean) =>
  isShiny ? `Shiny ${speciesName}` : speciesName;

export function displayFrontSprite(
  sprites: SpeciesSprites,
  gender: PokemonGender,
  isShiny: boolean,
): string | null {
  const isFemale = gender === PokemonGender.Female;

  if (isShiny) {
    return (isFemale ? sprites.frontShinyFemale : null) ?? sprites.frontShiny;
  }

  return (isFemale ? sprites.frontFemale : null) ?? sprites.frontDefault;
}
