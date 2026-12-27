import { PokemonType } from '../../../common/types/pokemon-type.enum.js';

type Multipliers = Partial<Record<PokemonType, number>>;

const EFFECTIVENESS: Record<PokemonType, Multipliers> = {
  [PokemonType.Bug]: {
    [PokemonType.Dark]: 2,
    [PokemonType.Fairy]: 0.5,
    [PokemonType.Fighting]: 0.5,
    [PokemonType.Fire]: 0.5,
    [PokemonType.Flying]: 0.5,
    [PokemonType.Ghost]: 0.5,
    [PokemonType.Grass]: 2,
    [PokemonType.Poison]: 0.5,
    [PokemonType.Psychic]: 2,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Dark]: {
    [PokemonType.Dark]: 0.5,
    [PokemonType.Fairy]: 0.5,
    [PokemonType.Fighting]: 0.5,
    [PokemonType.Ghost]: 2,
    [PokemonType.Psychic]: 2,
  },
  [PokemonType.Dragon]: {
    [PokemonType.Dragon]: 2,
    [PokemonType.Fairy]: 0,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Electric]: {
    [PokemonType.Dragon]: 0.5,
    [PokemonType.Electric]: 0.5,
    [PokemonType.Flying]: 2,
    [PokemonType.Grass]: 0.5,
    [PokemonType.Ground]: 0,
    [PokemonType.Water]: 2,
  },
  [PokemonType.Fairy]: {
    [PokemonType.Dark]: 2,
    [PokemonType.Dragon]: 2,
    [PokemonType.Fighting]: 2,
    [PokemonType.Fire]: 0.5,
    [PokemonType.Poison]: 0.5,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Fighting]: {
    [PokemonType.Bug]: 0.5,
    [PokemonType.Dark]: 2,
    [PokemonType.Fairy]: 0.5,
    [PokemonType.Flying]: 0.5,
    [PokemonType.Ghost]: 0,
    [PokemonType.Ice]: 2,
    [PokemonType.Normal]: 2,
    [PokemonType.Poison]: 0.5,
    [PokemonType.Psychic]: 0.5,
    [PokemonType.Rock]: 2,
    [PokemonType.Steel]: 2,
  },
  [PokemonType.Fire]: {
    [PokemonType.Bug]: 2,
    [PokemonType.Dragon]: 0.5,
    [PokemonType.Fire]: 0.5,
    [PokemonType.Grass]: 2,
    [PokemonType.Ice]: 2,
    [PokemonType.Rock]: 0.5,
    [PokemonType.Steel]: 2,
    [PokemonType.Water]: 0.5,
  },
  [PokemonType.Flying]: {
    [PokemonType.Bug]: 2,
    [PokemonType.Electric]: 0.5,
    [PokemonType.Fighting]: 2,
    [PokemonType.Grass]: 2,
    [PokemonType.Rock]: 0.5,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Ghost]: {
    [PokemonType.Dark]: 0.5,
    [PokemonType.Ghost]: 2,
    [PokemonType.Normal]: 0,
    [PokemonType.Psychic]: 2,
  },
  [PokemonType.Grass]: {
    [PokemonType.Bug]: 0.5,
    [PokemonType.Dragon]: 0.5,
    [PokemonType.Fire]: 0.5,
    [PokemonType.Flying]: 0.5,
    [PokemonType.Grass]: 0.5,
    [PokemonType.Ground]: 2,
    [PokemonType.Poison]: 0.5,
    [PokemonType.Rock]: 2,
    [PokemonType.Steel]: 0.5,
    [PokemonType.Water]: 2,
  },
  [PokemonType.Ground]: {
    [PokemonType.Bug]: 0.5,
    [PokemonType.Electric]: 2,
    [PokemonType.Fire]: 2,
    [PokemonType.Flying]: 0,
    [PokemonType.Grass]: 0.5,
    [PokemonType.Poison]: 2,
    [PokemonType.Rock]: 2,
    [PokemonType.Steel]: 2,
  },
  [PokemonType.Ice]: {
    [PokemonType.Dragon]: 2,
    [PokemonType.Fire]: 0.5,
    [PokemonType.Flying]: 2,
    [PokemonType.Grass]: 2,
    [PokemonType.Ground]: 2,
    [PokemonType.Ice]: 0.5,
    [PokemonType.Steel]: 0.5,
    [PokemonType.Water]: 0.5,
  },
  [PokemonType.Normal]: {
    [PokemonType.Ghost]: 0,
    [PokemonType.Rock]: 0.5,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Poison]: {
    [PokemonType.Fairy]: 2,
    [PokemonType.Ghost]: 0.5,
    [PokemonType.Grass]: 2,
    [PokemonType.Ground]: 0.5,
    [PokemonType.Poison]: 0.5,
    [PokemonType.Rock]: 0.5,
    [PokemonType.Steel]: 0,
  },
  [PokemonType.Psychic]: {
    [PokemonType.Dark]: 0,
    [PokemonType.Fighting]: 2,
    [PokemonType.Poison]: 2,
    [PokemonType.Psychic]: 0.5,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Rock]: {
    [PokemonType.Bug]: 2,
    [PokemonType.Fighting]: 0.5,
    [PokemonType.Fire]: 2,
    [PokemonType.Flying]: 2,
    [PokemonType.Ground]: 0.5,
    [PokemonType.Ice]: 2,
    [PokemonType.Poison]: 0.5,
    [PokemonType.Steel]: 0.5,
  },
  [PokemonType.Steel]: {
    [PokemonType.Electric]: 0.5,
    [PokemonType.Fairy]: 2,
    [PokemonType.Fire]: 0.5,
    [PokemonType.Ice]: 2,
    [PokemonType.Rock]: 2,
    [PokemonType.Steel]: 0.5,
    [PokemonType.Water]: 0.5,
  },
  [PokemonType.Water]: {
    [PokemonType.Dragon]: 0.5,
    [PokemonType.Fire]: 2,
    [PokemonType.Grass]: 0.5,
    [PokemonType.Ground]: 2,
    [PokemonType.Rock]: 2,
    [PokemonType.Water]: 0.5,
  },
};

export function typeMultiplier(
  attackType: PokemonType,
  defenderTypes: PokemonType[],
): number {
  return defenderTypes.reduce(
    (multiplier, type) => multiplier * (EFFECTIVENESS[attackType][type] ?? 1),
    1,
  );
}

export function damageTakenByType(defenderTypes: PokemonType[]) {
  const attackTypes = Object.values(PokemonType);

  return Object.fromEntries(
    attackTypes.map((type) => [type, typeMultiplier(type, defenderTypes)]),
  ) as Record<PokemonType, number>;
}
