import {
  IconAward,
  IconBuildingCastle,
  IconCoins,
  IconCrown,
  type Icon,
} from '@tabler/icons-react';
import { useId } from 'react';
import { regionLabels } from '@/shared/lib/labels';
import { countOf, formatMoney } from '@/shared/lib/utils';
import type { Battle } from '../../types/battle';

type BattleRewardsProps = {
  battle: Battle;
};

type Reward = { key: string; icon: Icon; title: string; note?: string };

export function BattleRewards({ battle }: BattleRewardsProps) {
  const titleId = useId();

  function getBadgeReward(): Reward | undefined {
    const { gym } = battle;

    if (!gym?.badge) return undefined;

    const { name, isNew, earnedCount, totalCount } = gym.badge;

    return {
      key: 'badge',
      icon: IconAward,
      title: name,
      note: isNew
        ? `${regionLabels[gym.region]} badges ${earnedCount} / ${totalCount}. The badge only comes the first time.`
        : 'You already have it: the badge only comes the first time.',
    };
  }

  const badgeReward = getBadgeReward();

  function getMoneyReward(): Reward | undefined {
    const { payout, trainer, type } = battle;

    if (!payout || !trainer) return undefined;

    const { amount, fullAmount } = payout;
    const gymNote = type === 'gym' ? 'Gyms pay on every win.' : undefined;

    return {
      key: 'money',
      icon: IconCoins,
      title: `+ ${formatMoney(amount)}`,
      note:
        amount < fullAmount
          ? `Reduced from ${formatMoney(fullAmount)}: your team outlevels ${trainer.shortName}.`
          : gymNote,
    };
  }

  const moneyReward = getMoneyReward();

  function getChampionReward(): Reward | undefined {
    const { eliteFourRun } = battle;

    if (!eliteFourRun?.championPrize) return undefined;

    return {
      key: 'champion-prize',
      icon: IconCrown,
      title: `+ ${formatMoney(eliteFourRun.championPrize)}`,
      note: 'Champion prize, paid for your first win only.',
    };
  }

  const championReward = getChampionReward();

  function getBattlePointsReward(): Reward | undefined {
    const { towerRun, status } = battle;

    if (!towerRun || status !== 'won') return undefined;

    const { floorBattlePoints, floorsClimbed, battlePointsEarned } = towerRun;

    return {
      key: 'battle-points',
      icon: IconBuildingCastle,
      title: `+ ${countOf(floorBattlePoints, 'Battle Point')}`,
      note: `This run: ${countOf(floorsClimbed, 'floor')}, ${countOf(battlePointsEarned, 'Battle Point')}.`,
    };
  }

  const battlePointsReward = getBattlePointsReward();

  const rewards = [
    badgeReward,
    moneyReward,
    championReward,
    battlePointsReward,
  ].filter((reward) => reward !== undefined);

  return (
    rewards.length > 0 && (
      <section
        className="flex flex-col gap-2"
        data-test="battle-rewards"
        aria-labelledby={titleId}
      >
        <h3
          className="text-sm font-semibold"
          id={titleId}
        >
          Your rewards
        </h3>
        <ul className="flex flex-col gap-2">
          {rewards.map((reward) => (
            <li
              className="flex items-center gap-3 rounded-lg border px-3 py-2.5"
              key={reward.key}
              data-test={`battle-rewards__${reward.key}-item`}
            >
              <reward.icon
                className="size-6 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <span className="flex flex-col gap-0.5">
                <strong className="text-lg tabular-nums">{reward.title}</strong>
                {reward.note ? (
                  <span className="text-xs text-muted-foreground">
                    {reward.note}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      </section>
    )
  );
}
