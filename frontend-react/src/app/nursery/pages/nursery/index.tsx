import { IconXMark } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppSectionHeading } from '@/shared/components/content/AppSectionHeading';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useNursery } from '../../hooks/useNursery';
import { IncubatorsGrid } from './IncubatorsGrid';

const breadcrumbs = [
  { name: 'Nursery', to: routes.nursery() },
  { name: 'Incubators' },
];

export function NurseryPage() {
  const nursery = useNursery();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Nursery"
        description="Manage your Pokémon eggs."
      />
      <AppSection>
        <AppSectionHeading
          title="Your incubators"
          description="Place an egg in an empty incubator, then hatch it when it is ready."
        />
        {nursery.data ? (
          <IncubatorsGrid
            nursery={nursery.data}
            actingIncubator={nursery.actingIncubator}
            onPurchase={nursery.purchaseIncubator}
            onPlaceEgg={nursery.placeEgg}
            onHatch={nursery.hatchEgg}
            onCaught={nursery.reload}
            onEggDue={nursery.checkForReadyEggs}
          />
        ) : nursery.hasFailed ? (
          <AppErrorState
            title="We couldn't load your incubators"
            data-test="incubators-grid__error-state"
            icon={IconXMark}
            onRetry={nursery.reload}
          />
        ) : (
          <AppSkeletonGroup
            className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
            label="Loading your incubators"
          >
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton
                className="h-68 rounded-xl"
                key={index}
              />
            ))}
          </AppSkeletonGroup>
        )}
      </AppSection>
    </AuthenticatedLayout>
  );
}
