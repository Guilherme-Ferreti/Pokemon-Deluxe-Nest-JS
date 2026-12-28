import { PokemonGender } from '../../../common/types/pokemon-gender.enum.js';
import type { SpeciesPortraits } from '../../../common/types/species-portraits.js';
import type { SpeciesSprites } from '../../../common/types/species-sprites.js';

export const displayName = (speciesName: string, isShiny: boolean) =>
  isShiny ? `Shiny ${speciesName}` : speciesName;

export function displayBackSprite(
  sprites: SpeciesSprites,
  gender: PokemonGender,
  isShiny: boolean,
): string | null {
  const isFemale = gender === PokemonGender.Female;

  const backSprite = isShiny
    ? ((isFemale ? sprites.backShinyFemale : null) ?? sprites.backShiny)
    : ((isFemale ? sprites.backFemale : null) ?? sprites.backDefault);

  return backSprite ?? displayFrontSprite(sprites, gender, isShiny);
}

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

export const displayPortrait = (
  portraits: SpeciesPortraits,
  isShiny: boolean,
) => (isShiny ? portraits.shiny : null) ?? portraits.regular;

export const displayTrainerName = ({
  trainerClass,
  name,
}: {
  trainerClass: string;
  name: string;
}) => `${trainerClass} ${name}`;

export function displayLevelRange(team: { level: number }[]): string {
  const levels = team.map(({ level }) => level);
  const lowest = Math.min(...levels);
  const highest = Math.max(...levels);

  return lowest === highest ? `${lowest}` : `${lowest}–${highest}`;
}
