import { IconTrees } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { BattleInProgressNotice } from '@/shared/components/game/BattleInProgressNotice';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useAreas } from '../../hooks/useAreas';
import { AreaCard } from './AreaCard';

const breadcrumbs = [
  { name: 'Explore', to: routes.explore() },
  { name: 'List' },
];

export function ExplorePage() {
  const areas = useAreas();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Explore"
        description="Pick an area to look for wild Pokémon."
      />
      {areas.hasFailed ? (
        <AppErrorState
          title="We couldn't load the areas"
          data-test="explore__error-state"
          icon={IconTrees}
          onRetry={areas.reload}
        />
      ) : areas.data ? (
        <>
          {areas.data.isBattleOngoing && (
            <BattleInProgressNotice description="Finish it before exploring again." />
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4">
            {areas.data.areas.map((area) => (
              <AreaCard
                key={area.slug}
                area={area}
              />
            ))}
          </div>
        </>
      ) : (
        <AppSkeletonGroup
          className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-4"
          label="Loading the areas"
        >
          {Array.from({ length: 9 }, (_, index) => (
            <Skeleton
              className="h-48 rounded-xl"
              key={index}
            />
          ))}
        </AppSkeletonGroup>
      )}
    </AuthenticatedLayout>
  );
}
