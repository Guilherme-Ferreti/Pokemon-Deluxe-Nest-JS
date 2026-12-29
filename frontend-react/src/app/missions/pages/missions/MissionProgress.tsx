import { Progress } from '@/shared/components/ui/progress';
import { cn, formatNumber } from '@/shared/lib/utils';
import type { Mission } from '../../types/missions';

type MissionProgressProps = {
  mission: Mission;
  className?: string;
};

export function MissionProgress({ mission, className }: MissionProgressProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <Progress
        className="flex-1"
        aria-label={`Progress of ${mission.description}`}
        value={(mission.progress / mission.target) * 100}
      />
      <span
        className="min-w-16 text-right text-sm font-semibold tabular-nums"
        data-test="mission-progress__indicator"
      >
        {formatNumber(mission.progress)} / {formatNumber(mission.target)}{' '}
        {mission.isCompleted && <>✓</>}
      </span>
    </div>
  );
}
