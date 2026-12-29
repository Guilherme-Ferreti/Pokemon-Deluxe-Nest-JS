import { IconTargetArrow } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { MissionResetCountdown } from '../../components/MissionResetCountdown';
import { useMissions } from '../../hooks/useMissions';
import { MissionsTabs } from './MissionsTabs';
import { MissionActionsContext } from '../../hooks/useMissionActions';

const breadcrumbs = [{ name: 'Missions', to: routes.missions() }];

export function MissionsPage() {
  const missions = useMissions();

  return (
    <MissionActionsContext value={missions.actions}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        <AppPageHeader
          title="Missions"
          description="Finish missions to earn boost stones, TMs and more."
        >
          {missions.data ? (
            <p className="text-sm text-muted-foreground">
              New daily missions in{' '}
              <MissionResetCountdown
                className="font-semibold text-foreground"
                resetsAt={missions.data.resetsAt}
                onComplete={missions.reload}
              />
            </p>
          ) : null}
        </AppPageHeader>
        {missions.data ? (
          <MissionsTabs missions={missions.data} />
        ) : missions.hasFailed ? (
          <AppErrorState
            title="We couldn't load your missions"
            data-test="missions__error-state"
            icon={IconTargetArrow}
            onRetry={missions.reload}
          />
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-4"
            label="Loading your missions"
          >
            <Skeleton className="h-9 w-full max-w-xs" />
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton
                className="h-32 rounded-xl"
                key={index}
              />
            ))}
          </AppSkeletonGroup>
        )}
      </AuthenticatedLayout>
    </MissionActionsContext>
  );
}
