import { IconAward } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { BattleInProgressNotice } from '@/shared/components/game/BattleInProgressNotice';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/hooks/useTabInUrl';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { regionLabels, toOptions } from '@/shared/lib/labels';
import { routes } from '@/shared/lib/routes';
import { useGyms } from '../../hooks/useGyms';
import { EliteFourCard } from './EliteFourCard';
import { GymBadgeCase } from './GymBadgeCase';
import { GymActionsContext } from '../../hooks/useGymActions';

export function GymsPage() {
  const [region, selectRegion] = useTabInUrl(regionLabels, 'kanto', 'region');

  const gyms = useGyms(region);

  const badgeCount = gyms.data?.gyms.filter(({ isWon }) => isWon).length ?? 0;

  const breadcrumbs = [
    { name: 'Gyms', to: routes.gyms() },
    { name: regionLabels[region] },
  ];

  return (
    <GymActionsContext value={gyms.actions}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        <AppPageHeader
          title="Gyms"
          description="Earn every badge of a region to challenge its Elite Four."
        />
        <Tabs
          className="gap-4"
          value={region}
          onValueChange={selectRegion}
          data-test="gyms-region-tabs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <TabsList className="h-auto max-w-full flex-wrap justify-start">
              {toOptions(regionLabels).map(({ value, label }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  data-test={`gyms-region-tabs__${value}-button`}
                >
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {gyms.data ? (
              <strong
                className="text-sm tabular-nums"
                data-test="gyms-region-tabs__badge-count-indicator"
              >
                Badges {badgeCount} / {gyms.data.gyms.length}
              </strong>
            ) : null}
          </div>
          {gyms.hasFailed ? (
            <AppErrorState
              title="We couldn't load the gyms"
              data-test="gyms__error-state"
              icon={IconAward}
              onRetry={gyms.reload}
            />
          ) : gyms.data ? (
            <>
              {gyms.data.isBattleOngoing && (
                <BattleInProgressNotice description="Finish it before challenging a gym." />
              )}
              <GymBadgeCase
                key={region}
                gyms={gyms.data.gyms}
              />
              {gyms.data.eliteFour.members.length > 0 && (
                <EliteFourCard
                  region={region}
                  eliteFour={gyms.data.eliteFour}
                  gymCount={gyms.data.gyms.length}
                  badgeCount={badgeCount}
                  onQuit={gyms.reload}
                />
              )}
            </>
          ) : (
            <AppSkeletonGroup
              className="flex flex-col gap-4"
              label="Loading the gyms"
            >
              <div className="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3">
                {Array.from({ length: 8 }, (_, index) => (
                  <Skeleton
                    className="h-40 rounded-xl"
                    key={index}
                  />
                ))}
              </div>
              <Skeleton className="h-32 rounded-xl" />
            </AppSkeletonGroup>
          )}
        </Tabs>
      </AuthenticatedLayout>
    </GymActionsContext>
  );
}
