import { regionLabels } from '@/shared/lib/labels';
import { countOf, formatNumber } from '@/shared/lib/utils';
import type { Battle, BattleStatus } from '../types/battle';

export type EndedStatus = Exclude<BattleStatus, 'ongoing'>;

export type ResultHeading = {
  title: string;
  description?: string;
  badge?: string;
};

export function resultHeading(
  battle: Battle,
  status: EndedStatus,
): ResultHeading {
  if (!battle.trainer) return wildHeading(battle, status);
  if (battle.towerRun) return towerHeading(battle.towerRun);

  return battle.eliteFourRun
    ? eliteFourHeading(battle.eliteFourRun, battle.trainer, status)
    : trainerHeading(battle.trainer, status);
}

function wildHeading(
  { opponent, caughtPokemon }: Battle,
  status: EndedStatus,
): ResultHeading {
  switch (status) {
    case 'won':
      return {
        title: 'You won!',
        description: `The wild ${opponent.name} fainted.`,
      };
    case 'lost':
      return { title: `You lost to the wild ${opponent.name}` };
    case 'forfeited':
      return { title: 'You got away safely' };
    case 'caught':
      return {
        title: `Gotcha! ${opponent.name} was caught`,
        description: caughtPokemon
          ? caughtDescription(caughtPokemon)
          : undefined,
      };
  }
}

function caughtDescription({
  pokeballName,
  inParty,
}: NonNullable<Battle['caughtPokemon']>) {
  const article = /^[aeiou]/i.test(pokeballName) ? 'an' : 'a';
  const destination = inParty ? "It's in your party." : "It's in your Box.";

  return `Caught with ${article} ${pokeballName}. ${destination}`;
}

function trainerHeading(
  { name }: NonNullable<Battle['trainer']>,
  status: EndedStatus,
): ResultHeading {
  return status === 'won'
    ? { title: `You beat ${name}!` }
    : { title: `You lost to ${name}`, description: 'No money this time.' };
}

function eliteFourHeading(
  { region, status: runStatus, steps }: NonNullable<Battle['eliteFourRun']>,
  { name, shortName }: NonNullable<Battle['trainer']>,
  status: EndedStatus,
): ResultHeading {
  if (status !== 'won') {
    return {
      title: `You lost to ${name}`,
      description: `Your Elite Four run is over: next time you start again from ${steps[0]?.name}.`,
    };
  }

  if (runStatus === 'won') {
    return {
      title: `You're the ${regionLabels[region]} Champion!`,
      description: `You beat ${shortName}.`,
      badge: `${regionLabels[region]} Champion ✓`,
    };
  }

  const beatenCount = steps.filter(({ isBeaten }) => isBeaten).length;

  return {
    title: `You beat ${shortName}!`,
    description: `${beatenCount} of ${steps.length} beaten. Your party is healed before the next battle.`,
  };
}

function towerHeading({
  floor,
  topFloor,
  isActive,
  hasBattleEndedRun,
  isCheckpointCleared,
  floorsClimbed,
  battlePointsEarned,
  nextCheckpoint,
  isNewBest,
}: NonNullable<Battle['towerRun']>): ResultHeading {
  if (hasBattleEndedRun) {
    return {
      title:
        floorsClimbed >= topFloor
          ? 'You reached the top of the Tower!'
          : `Run over at floor ${formatNumber(floor)}`,
      description: `You climbed ${countOf(floorsClimbed, 'floor')} and earned ${countOf(battlePointsEarned, 'Battle Point')}.`,
      badge: isNewBest ? 'New best floor!' : undefined,
    };
  }

  const title = `Floor ${formatNumber(floor)} cleared!`;

  if (!isActive) return { title };

  const healing = isCheckpointCleared
    ? 'Checkpoint! Your team was fully healed.'
    : 'HP carries over.';
  const upcoming =
    nextCheckpoint > topFloor
      ? `The top is floor ${formatNumber(topFloor)}.`
      : `Next checkpoint at floor ${formatNumber(nextCheckpoint)}.`;

  return { title, description: `${healing} ${upcoming}` };
}
