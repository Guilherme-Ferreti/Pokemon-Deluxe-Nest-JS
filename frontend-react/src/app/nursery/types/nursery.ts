import type { PokemonGender } from '@/shared/lib/labels';

export type HatchedPokemon = {
  name: string;
  frontSprite: string | null;
  gender: PokemonGender;
};

type IncubatorState =
  | {
      status: 'not-purchased' | 'idle';
      startedAt: null;
      readyToHatchAt: null;
      pokemon: null;
    }
  | {
      status: 'incubating' | 'ready-to-hatch';
      startedAt: string;
      readyToHatchAt: string;
      pokemon: null;
    }
  | {
      status: 'ready-to-catch';
      startedAt: string;
      readyToHatchAt: string;
      pokemon: HatchedPokemon;
    };

export type Incubator = { index: number } & IncubatorState;

export type IncubatorWith<Status extends Incubator['status']> = Extract<
  Incubator,
  { status: Status }
>;

export type OwnedPokeball = {
  id: string;
  name: string;
  sprite: string | null;
  quantity: number;
};

export type Nursery = {
  incubators: Incubator[];
  nextIncubatorPrice: number;
  pokeballs: OwnedPokeball[];
};
