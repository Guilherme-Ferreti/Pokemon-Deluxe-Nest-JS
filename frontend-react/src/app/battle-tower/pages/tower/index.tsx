import { IconBuildingCastle, IconHeartPlus } from '@tabler/icons-react';
import { useState } from 'react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { BattleInProgressNotice } from '@/shared/components/game/BattleInProgressNotice';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Alert, AlertTitle } from '@/shared/components/ui/alert';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useTower } from '../../hooks/useTower';
import { TowerLobbyCard } from './TowerLobbyCard';
import { TowerRunCard } from './TowerRunCard';
import { TowerRunSummaryCard } from './TowerRunSummaryCard';
import { TowerStats } from './TowerStats';
import { TowerActionsContext } from '../../hooks/useTowerActions';

const breadcrumbs = [{ name: 'Battle Tower', to: routes.battleTower() }];

export function TowerPage() {
  const tower = useTower();

  const [isStartingNewRun, setIsStartingNewRun] = useState(false);

  if (isStartingNewRun && tower.data?.activeRun) setIsStartingNewRun(false);

  return (
    <TowerActionsContext value={tower.actions}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        <AppPageHeader
          title="Battle Tower"
          description="Climb as high as you can with 6 Pokémon. Damage carries over between floors."
        />
        {tower.hasFailed ? (
          <AppErrorState
            title="We couldn't load the Battle Tower"
            data-test="tower__error-state"
            icon={IconBuildingCastle}
            onRetry={tower.reload}
          />
        ) : tower.data ? (
          <>
            {tower.data.isBattleOngoing && (
              <BattleInProgressNotice description="Finish it before your next Tower battle." />
            )}
            <TowerStats tower={tower.data} />
            {tower.data.activeRun ? (
              <>
                {tower.data.activeRun.isCheckpointReached && (
                  <Alert
                    className="border-green-600/40 bg-green-50 text-green-800 dark:border-green-400/40 dark:bg-green-950 dark:text-green-300"
                    data-test="tower__checkpoint-alert"
                  >
                    <IconHeartPlus />
                    <AlertTitle>
                      Checkpoint! Your team was fully healed.
                    </AlertTitle>
                  </Alert>
                )}
                <TowerRunCard
                  run={tower.data.activeRun}
                  topFloor={tower.data.topFloor}
                  isBattleOngoing={tower.data.isBattleOngoing}
                />
              </>
            ) : tower.data.endedRun && !isStartingNewRun ? (
              <TowerRunSummaryCard
                run={tower.data.endedRun}
                topFloor={tower.data.topFloor}
                onStartNewRun={() => setIsStartingNewRun(true)}
              />
            ) : (
              <TowerLobbyCard
                teamSize={tower.data.teamSize}
                boxPickerSize={tower.data.boxPickerSize}
              />
            )}
          </>
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-4"
            label="Loading the Battle Tower"
          >
            <Skeleton className="h-24 rounded-xl sm:max-w-md" />
            <Skeleton className="h-96 rounded-xl" />
          </AppSkeletonGroup>
        )}
      </AuthenticatedLayout>
    </TowerActionsContext>
  );
}
