import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/utils';
import { describeReward } from '../../lib/missions';
import type { Mission } from '../../types/missions';
import { MissionClaimButton } from './MissionClaimButton';
import { MissionProgress } from './MissionProgress';
import { MissionRewardList } from './MissionRewardList';

type MissionAchievementRowProps = ComponentProps<'div'> & {
  mission: Mission;
  maxStack: number;
};

export function MissionAchievementRow({
  mission,
  maxStack,
  ...props
}: MissionAchievementRowProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3',
        mission.isClaimed && 'opacity-55',
      )}
      {...props}
    >
      <span className="min-w-40 flex-[1_1_200px] font-medium">
        {mission.description}
      </span>
      {mission.isClaimed ? (
        <span className="text-sm text-muted-foreground">
          Claimed ✓ · {describeReward(mission.reward)}
        </span>
      ) : (
        <>
          <MissionProgress
            className="flex-[1_1_200px]"
            mission={mission}
          />
          <MissionRewardList reward={mission.reward} />
          {mission.isCompleted && (
            <MissionClaimButton
              mission={mission}
              maxStack={maxStack}
            />
          )}
        </>
      )}
    </div>
  );
}
