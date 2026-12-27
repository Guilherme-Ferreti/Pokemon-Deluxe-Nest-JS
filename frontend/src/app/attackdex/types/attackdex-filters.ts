import type { Ailment, PokemonType } from '@/shared/lib/labels';
import type { Sort } from '@/shared/lib/sort';

export const moveTraitLabels = {
  'z-move': 'Z-Move',
  'dynamax-move': 'Dynamax Move',
};

export const attackdexSortLabels = {
  name: 'Name',
  power: 'Power',
  accuracy: 'Accuracy',
  ailmentChance: 'Ailment chance',
  flinchChance: 'Flinch chance',
};

export type MoveTrait = keyof typeof moveTraitLabels;
export type AttackdexSort = Sort<keyof typeof attackdexSortLabels>;

export type AttackdexFilters = AttackdexSort & {
  search: string;
  types: PokemonType[];
  ailments: Ailment[];
  traits: MoveTrait[];
};

export const defaultAttackdexSort: AttackdexSort = {
  sort: 'name',
  dir: 'asc',
};
