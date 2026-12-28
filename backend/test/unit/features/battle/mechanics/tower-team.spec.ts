import { describe, expect, it } from 'vitest';
import type { TowerTeamMember } from '../../../../../src/common/types/tower-team-member.js';
import { PokemonGender } from '../../../../../src/common/types/pokemon-gender.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import { createSide } from '../../../../../src/features/battle/mechanics/combatants.js';
import {
  healTeam,
  paidExperienceGains,
  teamAfterBattle,
  towerCombatants,
} from '../../../../../src/features/battle/mechanics/tower-team.js';
import { buildState } from '../support/builders.js';

const buildMember = (
  pokemonId: string,
  member: Partial<TowerTeamMember> = {},
): TowerTeamMember => ({
  pokemonId,
  speciesId: 'Pikachu',
  level: 50,
  boost: 0,
  isShiny: false,
  gender: PokemonGender.Male,
  types: [PokemonType.Electric],
  moveIds: ['Tackle'],
  maxHp: 200,
  currentHp: 200,
  savedExperience: 0,
  payment: null,
  ...member,
});

const gain = (combatantIndex: number, earnedExperience: number) => ({
  combatantIndex,
  earnedExperience,
  levelBefore: 50,
  levelAfter: 50,
  isFromExperienceShare: false,
  isAtMaxLevel: false,
});

const team = [
  buildMember('fainted', { currentHp: 0, savedExperience: 100 }),
  buildMember('hurt', { currentHp: 80 }),
  buildMember('rested'),
];

describe('Tower team', () => {
  it('battles with the HP it has left, led by the first one standing', () => {
    const { combatants, activeIndex } = createSide(towerCombatants(team));

    expect(activeIndex).toBe(1);
    expect(
      combatants.map(({ pokemonId, currentHp, hasEnteredField }) => [
        pokemonId,
        currentHp,
        hasEnteredField,
      ]),
    ).toEqual([
      ['fainted', 0, false],
      ['hurt', 80, true],
      ['rested', 200, false],
    ]);
    expect(combatants[0]).not.toHaveProperty('savedExperience');
  });

  it('keeps the damage and saves the XP, also after the order changed', () => {
    const playerSide = createSide(towerCombatants(team));

    playerSide.combatants[1].currentHp = 30;

    const after = teamAfterBattle(
      team.toReversed(),
      buildState({ playerSide, experienceGains: [gain(0, 50), gain(1, 70)] }),
    );

    expect(
      after.map(({ pokemonId, currentHp, savedExperience }) => [
        pokemonId,
        currentHp,
        savedExperience,
      ]),
    ).toEqual([
      ['rested', 200, 0],
      ['hurt', 30, 70],
      ['fainted', 0, 150],
    ]);
  });

  it('is fully healed at a checkpoint', () => {
    expect(healTeam(team).map(({ currentHp }) => currentHp)).toEqual([
      200, 200, 200,
    ]);
  });

  it('shows what each one was paid, without those that are gone', () => {
    const payment = {
      earnedExperience: 1500,
      levelBefore: 50,
      levelAfter: 51,
      isAtMaxLevel: false,
    };

    expect(
      paidExperienceGains(
        [team[0], { ...team[1], payment }],
        buildState({ playerSide: createSide(towerCombatants(team)) }),
      ),
    ).toEqual([
      { ...payment, combatantIndex: 1, isFromExperienceShare: false },
    ]);
  });
});
