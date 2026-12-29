import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { cn } from '@/shared/lib/utils';
import { MissionDifficultyBadge } from '../../components/MissionDifficultyBadge';
import { isClaimable } from '../../lib/missions';
import type { Mission } from '../../types/missions';
import { MissionClaimButton } from './MissionClaimButton';
import { MissionProgress } from './MissionProgress';
import { MissionRerollButton } from './MissionRerollButton';
import { MissionRewardList } from './MissionRewardList';

type MissionCardProps = {
  mission: Mission;
  isRerollUsed: boolean;
  maxStack: number;
};

export function MissionCard({
  mission,
  isRerollUsed,
  maxStack,
}: MissionCardProps) {
  const isStreakBonus = mission.difficulty === null;

  const testId = `mission-${mission.difficulty ?? 'streak-bonus'}-card`;

  return (
    <Card
      className={cn(
        'flex-row flex-wrap items-center gap-x-4 gap-y-3 px-6',
        isStreakBonus &&
          'border-amber-400 ring-1 ring-amber-400 dark:border-amber-500 dark:ring-amber-500',
        !isStreakBonus &&
          isClaimable(mission) &&
          'border-green-600/40 ring-1 ring-green-600/20 dark:border-green-400/40 dark:ring-green-400/20',
        mission.isClaimed && 'opacity-55',
      )}
      data-test={testId}
    >
      <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {mission.difficulty ? (
            <MissionDifficultyBadge difficulty={mission.difficulty} />
          ) : (
            <Badge
              className="border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
              variant="outline"
            >
              Streak bonus
            </Badge>
          )}
          <span className="font-semibold">{mission.description}</span>
        </div>
        {!isStreakBonus && <MissionProgress mission={mission} />}
        {!mission.isClaimed && <MissionRewardList reward={mission.reward} />}
      </div>
      <div className="ml-auto">
        {mission.isClaimed ? (
          <span className="text-sm text-muted-foreground">Claimed ✓</span>
        ) : mission.isCompleted ? (
          <MissionClaimButton
            mission={mission}
            maxStack={maxStack}
            data-test={`${testId}__claim-button`}
          />
        ) : (
          <MissionRerollButton
            mission={mission}
            isUsed={isRerollUsed}
            data-test={`${testId}__reroll-button`}
          />
        )}
      </div>
    </Card>
  );
}
