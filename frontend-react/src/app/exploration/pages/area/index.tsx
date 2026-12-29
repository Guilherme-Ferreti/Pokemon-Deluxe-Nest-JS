import { IconSearch, IconTrees } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppButton } from '@/shared/components/form/AppButton';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { areaLabels } from '@/shared/lib/labels';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { routes } from '@/shared/lib/routes';
import { useArea } from '../../hooks/useArea';
import { AreaSpeciesDialog } from './AreaSpeciesDialog';
import { BattleInProgressEmptyState } from './BattleInProgressEmptyState';
import { EncounterActions } from './EncounterActions';
import { EncounterCard } from './EncounterCard';
import { TrainerEncounterCard } from './TrainerEncounterCard';

export function AreaPage() {
  const area = useArea();

  const areaName = area.data && areaLabels[area.data.slug];

  const breadcrumbs = [
    { name: 'Explore', to: routes.explore() },
    { name: area.isNotFound ? 'Not found' : (areaName ?? 'Area') },
  ];

  usePageTitle(areaName);

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      {area.isNotFound ? (
        <AppEmptyState
          title="Area not found"
          description="There's no such area to explore."
          data-test="explore-area__not-found-state"
          icon={IconTrees}
        >
          <Button
            asChild
            variant="outline"
          >
            <Link to={routes.explore()}>Back to the areas</Link>
          </Button>
        </AppEmptyState>
      ) : area.hasFailed ? (
        <AppErrorState
          title="We couldn't load this area"
          data-test="explore-area__error-state"
          icon={IconTrees}
          onRetry={area.reload}
        />
      ) : area.data && areaName ? (
        <>
          <div className="flex flex-col gap-1.5">
            <AppPageHeader title={areaName}>
              <AreaSpeciesDialog area={area.data.slug} />
            </AppPageHeader>
            <PokemonTypeBadges types={area.data.types} />
          </div>
          {area.data.isBattleOngoing ? (
            <BattleInProgressEmptyState />
          ) : area.data.encounter?.kind === 'trainer' ? (
            <TrainerEncounterCard encounter={area.data.encounter}>
              <EncounterActions
                running={area.running}
                onBattle={area.battle}
                onExplore={area.explore}
              />
            </TrainerEncounterCard>
          ) : area.data.encounter ? (
            <EncounterCard encounter={area.data.encounter}>
              <EncounterActions
                running={area.running}
                onBattle={area.battle}
                onExplore={area.explore}
              />
            </EncounterCard>
          ) : (
            <Card className="py-0">
              <AppEmptyState
                title="Nothing here yet"
                data-test="explore-area__empty-state"
                description={`Explore the ${areaName} to find a wild Pokémon.`}
                icon={IconSearch}
              >
                <AppButton
                  type="button"
                  size="lg"
                  data-test="explore-area__explore-button"
                  loading={!!area.running}
                  onClick={area.explore}
                >
                  Explore
                </AppButton>
              </AppEmptyState>
            </Card>
          )}
        </>
      ) : (
        <AppSkeletonGroup
          className="flex flex-col gap-8"
          label="Loading the area"
        >
          <Skeleton className="h-16 w-56 rounded-xl" />
          <Skeleton className="mx-auto h-88 w-full max-w-md rounded-xl" />
        </AppSkeletonGroup>
      )}
    </AuthenticatedLayout>
  );
}
