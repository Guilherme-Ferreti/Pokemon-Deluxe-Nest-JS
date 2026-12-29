import {
  IconArrowsExchange,
  IconBuildingCastle,
  IconEgg,
  IconGift,
  IconSwords,
  IconTargetArrow,
  IconTrees,
  type Icon,
} from '@tabler/icons-react';
import { routes } from '@/shared/lib/routes';
import { countOf } from '@/shared/lib/utils';
import type { Waiting } from '../types/dashboard';

export type WaitingItem = {
  id: string;
  icon: Icon;
  text: string;
  to: string;
};

type ListingWithOffers = Waiting['listingsWithOffers'][number];

/** The most urgent come first. */
export function describeWaitingItems(waiting: Waiting): WaitingItem[] {
  const { battle, eggsToHatch, pokemonToCatch, rewardsToClaim, towerFloor } =
    waiting;
  const items: WaitingItem[] = [];

  if (waiting.isNewPlayer) {
    items.push(
      {
        id: 'explore',
        icon: IconTrees,
        text: 'Start exploring to find wild Pokémon.',
        to: routes.explore(),
      },
      {
        id: 'daily-missions',
        icon: IconTargetArrow,
        text: 'Your first daily missions are ready.',
        to: routes.missions(),
      },
    );
  }

  if (battle) {
    items.push({
      id: 'battle',
      icon: IconSwords,
      text: `You're in the middle of ${describeBattle(battle)}.`,
      to: routes.battle(),
    });
  }

  if (eggsToHatch > 0) {
    items.push({
      id: 'eggs-to-hatch',
      icon: IconEgg,
      text: `${countOf(eggsToHatch, 'egg')} ${isOrAre(eggsToHatch)} ready to hatch.`,
      to: routes.nursery(),
    });
  }

  if (pokemonToCatch > 0) {
    items.push({
      id: 'pokemon-to-catch',
      icon: IconEgg,
      text: `${pokemonToCatch} hatched Pokémon ${isOrAre(pokemonToCatch)} ready to catch.`,
      to: routes.nursery(),
    });
  }

  if (rewardsToClaim > 0) {
    items.push({
      id: 'rewards',
      icon: IconGift,
      text: `${countOf(rewardsToClaim, 'reward')} to claim.`,
      to: routes.missions(),
    });
  }

  for (const listing of waiting.listingsWithOffers) {
    items.push({
      id: `offers-${listing.id}`,
      icon: IconArrowsExchange,
      text: describeOffers(listing),
      to: routes.tradeListing(listing.id),
    });
  }

  if (towerFloor !== null) {
    items.push({
      id: 'tower-run',
      icon: IconBuildingCastle,
      text: `Your Battle Tower run is waiting at floor ${towerFloor}.`,
      to: routes.battleTower(),
    });
  }

  return items;
}

const isOrAre = (count: number) => (count === 1 ? 'is' : 'are');

function describeBattle({
  type,
  opponentName,
}: NonNullable<Waiting['battle']>) {
  if (type === 'battle-tower') return 'a Battle Tower battle';
  if (type === 'wild') return `a battle with a wild ${opponentName}`;

  return `a battle with ${opponentName}`;
}

const describeOffers = ({
  pokemonName,
  offerCount,
  latestOffererName,
}: ListingWithOffers) =>
  offerCount === 1
    ? `${latestOffererName} made an offer on your ${pokemonName}.`
    : `${offerCount} offers on your ${pokemonName}.`;
