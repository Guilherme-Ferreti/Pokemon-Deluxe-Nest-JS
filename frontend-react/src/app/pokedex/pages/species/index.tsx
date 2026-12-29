import { IconPokeball } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';
import { useSpecies } from '../../hooks/useSpecies';
import { BaseMovesCard } from './BaseMovesCard';
import { CatchStatisticsCard } from './CatchStatisticsCard';
import { DamageTakenCard } from './DamageTakenCard';
import { EvolutionChainCard } from './EvolutionChainCard';
import { NavigationLinks } from './NavigationLinks';
import { OverviewCard } from './OverviewCard';
import { SpeciesHero } from './SpeciesHero';
import { SpeciesSearchInput } from './SpeciesSearchInput';

export function SpeciesPage() {
  const species = useSpecies();

  const breadcrumbs = [
    { name: 'Pokédex', to: routes.pokedex() },
    { name: species.isNotFound ? 'Not found' : (species.data?.name ?? 'View') },
  ];

  usePageTitle(species.data?.name);

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      {species.isNotFound ? (
        <AppEmptyState
          title="Pokémon not found"
          description="There's no such Pokémon in the Pokédex."
          data-test="species__not-found-state"
          icon={IconPokeball}
        >
          <Button
            asChild
            variant="outline"
          >
            <Link to={routes.pokedex()}>Back to the Pokédex</Link>
          </Button>
        </AppEmptyState>
      ) : species.hasFailed ? (
        <AppErrorState
          title="We couldn't load this Pokémon"
          data-test="species__error-state"
          icon={IconPokeball}
          onRetry={species.reload}
        />
      ) : species.data ? (
        <>
          <AppSection className="flex-wrap items-center justify-center @3xl/main-content:flex-row @3xl/main-content:justify-between">
            <SpeciesSearchInput className="w-full max-w-89" />
            <NavigationLinks species={species.data} />
          </AppSection>
          <div
            className={cn(
              'space-y-4 transition-opacity',
              species.isLoading && 'opacity-60',
            )}
            aria-busy={species.isLoading}
          >
            <div className="grid items-start gap-4 @2xl/main-content:grid-cols-2 @4xl/main-content:grid-cols-3 @4xl/main-content:grid-rows-[auto_1fr]">
              <section className="@2xl/main-content:col-span-2">
                <SpeciesHero species={species.data} />
              </section>
              <div className="flex flex-col gap-4 @4xl/main-content:col-start-3 @4xl/main-content:row-span-2 @4xl/main-content:row-start-1">
                <section>
                  <OverviewCard species={species.data} />
                </section>
                <section>
                  <EvolutionChainCard species={species.data} />
                </section>
              </div>
              <div className="grid items-start gap-4 @4xl/main-content:col-span-2 @4xl/main-content:grid-cols-2">
                <section>
                  <DamageTakenCard species={species.data} />
                </section>
                <section>
                  <CatchStatisticsCard species={species.data} />
                </section>
              </div>
            </div>
            <section>
              <BaseMovesCard species={species.data} />
            </section>
          </div>
        </>
      ) : (
        <AppSkeletonGroup
          className="grid gap-4 @2xl/main-content:grid-cols-2 @4xl/main-content:grid-cols-3"
          label="Loading the Pokémon"
        >
          <Skeleton className="h-64 rounded-xl @2xl/main-content:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl @2xl/main-content:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
        </AppSkeletonGroup>
      )}
    </AuthenticatedLayout>
  );
}
