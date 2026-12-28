import { expect } from 'vitest';
import type { Random } from '../../../../../src/common/utils/random.js';

export interface ScriptedRandom extends Random {
  chances: number[];
  expectAllRollsUsed(): void;
}

export function scriptedRandom(rolls: unknown[]): ScriptedRandom {
  const remaining = [...rolls];
  const chances: number[] = [];

  const next = (type: 'boolean' | 'number') => {
    if (remaining.length === 0) throw new Error(`Unexpected ${type} roll.`);

    const roll = remaining.shift();

    if (typeof roll !== type) {
      throw new Error(`Expected a ${type} roll, got ${JSON.stringify(roll)}.`);
    }

    return roll;
  };

  const nextBetween = (min: number, max: number) => {
    const roll = next('number') as number;

    if (roll < min || roll > max) {
      throw new Error(`${roll} is not between ${min} and ${max}.`);
    }

    return roll;
  };

  return {
    chances,
    chance: (percentage) => {
      chances.push(percentage);

      return next('boolean') as boolean;
    },
    integer: nextBetween,
    float: nextBetween,
    pick: <T>(items: readonly T[]) => {
      const roll = remaining.shift() as T;

      if (!items.includes(roll)) {
        throw new Error(`${JSON.stringify(roll)} is not one of the items.`);
      }

      return roll;
    },
    expectAllRollsUsed: () => expect(remaining).toEqual([]),
  };
}
