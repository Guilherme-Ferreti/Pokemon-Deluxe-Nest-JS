import { Link } from 'react-router';
import { MissionDifficultyBadge } from '@/app/missions/components/MissionDifficultyBadge';
import { MissionResetCountdown } from '@/app/missions/components/MissionResetCountdown';
import { Button } from '@/shared/components/ui/button';
import { useApiData } from '@/shared/hooks/useApiData';
import { routes } from '@/shared/lib/routes';
import { cn, countOf, formatNumber } from '@/shared/lib/utils';
import type { DailyMissions } from '../../types/dashboard';
import { DashboardCard } from './DashboardCard';

export function DailyMissionsCard() {
  const dailies = useApiData<DailyMissions>('/dashboard/daily-missions');

  return (
    <DashboardCard
      title="Daily missions"
      data-test="daily-missions-card"
      source={dailies}
      skeletonRows={4}
      action={
        <>
          {dailies.data ? (
            <span className="text-xs text-muted-foreground">
              New in{' '}
              <MissionResetCountdown
                resetsAt={dailies.data.resetsAt}
                onComplete={dailies.reload}
              />
            </span>
          ) : null}
        </>
      }
    >
      {dailies.data ? (
        <>
          <ul className="flex flex-col divide-y">
            {dailies.data.missions.map((mission) => (
              <li
                className="flex items-center gap-3 px-4 py-2 text-sm"
                key={mission.id}
                data-test={`daily-missions-card__${mission.difficulty}-item`}
              >
                <MissionDifficultyBadge difficulty={mission.difficulty} />
                <span className="flex-1">{mission.description}</span>
                <span
                  className={cn(
                    'tabular-nums',
                    mission.isCompleted
                      ? 'font-semibold text-green-700 dark:text-green-400'
                      : 'text-muted-foreground',
                  )}
                >
                  {formatNumber(mission.progress)} /{' '}
                  {formatNumber(mission.target)} {mission.isCompleted && <>✓</>}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between px-4 text-sm">
            <span data-test="daily-missions-card__streak">
              <strong>Streak:</strong> {countOf(dailies.data.streak, 'day')}
            </span>
            <Button
              className="px-0"
              variant="link"
              size="sm"
              asChild
            >
              <Link to={routes.missions()}>All missions</Link>
            </Button>
          </div>
        </>
      ) : null}
    </DashboardCard>
  );
}
