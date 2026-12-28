import type { FilterOption } from '@/shared/types/list';

export const pokemonTypeLabels = {
  bug: 'Bug',
  dark: 'Dark',
  dragon: 'Dragon',
  electric: 'Electric',
  fairy: 'Fairy',
  fighting: 'Fighting',
  fire: 'Fire',
  flying: 'Flying',
  ghost: 'Ghost',
  grass: 'Grass',
  ground: 'Ground',
  ice: 'Ice',
  normal: 'Normal',
  poison: 'Poison',
  psychic: 'Psychic',
  rock: 'Rock',
  steel: 'Steel',
  water: 'Water',
};

export const speciesTraitLabels = {
  baby: 'Baby',
  legendary: 'Legendary',
  mythical: 'Mythical',
  mega: 'Mega',
  gmax: 'G-Max',
  'ultra-beast': 'Ultra Beast',
};

export const generationLabels = {
  '1': 'Gen I',
  '2': 'Gen II',
  '3': 'Gen III',
  '4': 'Gen IV',
  '5': 'Gen V',
  '6': 'Gen VI',
  '7': 'Gen VII',
  '8': 'Gen VIII',
  '9': 'Gen IX',
};

export const regionLabels = {
  kanto: 'Kanto',
  johto: 'Johto',
  hoenn: 'Hoenn',
  sinnoh: 'Sinnoh',
  unova: 'Unova',
  kalos: 'Kalos',
  alola: 'Alola',
  galar: 'Galar',
  paldea: 'Paldea',
};

export const pokemonGenderLabels = {
  genderless: 'Genderless',
  male: 'Male',
  female: 'Female',
};

export const ailmentLabels = {
  burn: 'Burn',
  confusion: 'Confusion',
  freeze: 'Freeze',
  paralysis: 'Paralysis',
  poison: 'Poison',
  sleep: 'Sleep',
  unknown: 'Unknown',
};

export const areaLabels = {
  meadow: 'Meadow',
  forest: 'Forest',
  coast: 'Coast',
  volcano: 'Volcano',
  'power-plant': 'Power Plant',
  cave: 'Cave',
  'snowy-peak': 'Snowy Peak',
  'haunted-tower': 'Haunted Tower',
  'ancient-ruins': 'Ancient Ruins',
};

export const trainerCategoryLabels = {
  townsfolk: 'Townsfolk',
  outdoors: 'Outdoors',
  water: 'Water',
  fighters: 'Fighters',
  mystics: 'Mystics',
  experts: 'Experts',
};

export const sortDirectionLabels = {
  asc: 'Ascending',
  desc: 'Descending',
};

export type PokemonType = keyof typeof pokemonTypeLabels;
export type SpeciesTrait = keyof typeof speciesTraitLabels;
export type Generation = `${keyof typeof generationLabels}`;
export type Region = keyof typeof regionLabels;
export type PokemonGender = keyof typeof pokemonGenderLabels;
export type Ailment = keyof typeof ailmentLabels;
export type Area = keyof typeof areaLabels;
export type TrainerCategory = keyof typeof trainerCategoryLabels;
export type SortDirection = keyof typeof sortDirectionLabels;

export function toOptions<T extends string>(
  labels: Record<T, string>,
): FilterOption<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({
    value,
    label: labels[value],
  }));
}
