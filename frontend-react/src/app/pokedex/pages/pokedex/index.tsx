import { IconXMark } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { InBoxIcon } from '@/shared/components/game/InBoxIcon';
import { NotInBoxIcon } from '@/shared/components/game/NotInBoxIcon';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { AppPagination } from '@/shared/components/list/AppPagination';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';
import { useSpeciesList } from '../../hooks/useSpeciesList';
import { SpeciesSearchForm } from './SpeciesSearchForm';
import { SpeciesTable } from './SpeciesTable';

const breadcrumbs = [
  { name: 'Pokédex', to: routes.pokedex() },
  { name: 'List' },
];

export function PokedexPage() {
  const species = useSpeciesList();

  return (
    <AuthenticatedLayout
      pageSize="small"
      breadcrumbs={breadcrumbs}
    >
      <AppPageHeader
        title="Pokédex"
        description="Below is a list of all Pokémon in the game."
      />
      <p>
        The <InBoxIcon /> icon indicates Pokémon you have in your box. <br />{' '}
        The <NotInBoxIcon /> icon indicates Pokémon you do not have in your box.
      </p>
      <AppSection>
        <Card className="gap-4 p-4">
          <SpeciesSearchForm />
          {species.hasFailed ? (
            <AppErrorState
              title="We couldn't load the Pokédex"
              data-test="species-table__error-state"
              icon={IconXMark}
              onRetry={species.reload}
            />
          ) : !species.list ? (
            <AppSkeletonGroup
              className="flex flex-col gap-3"
              label="Loading the Pokédex"
            >
              {Array.from({ length: 10 }, (_, index) => (
                <Skeleton
                  className="h-9"
                  key={index}
                />
              ))}
            </AppSkeletonGroup>
          ) : species.list.data.length > 0 ? (
            <SpeciesTable
              className={cn(
                'transition-opacity',
                species.isLoading && 'opacity-60',
              )}
              aria-busy={species.isLoading}
              speciesList={species.list.data}
            />
          ) : (
            <AppEmptyState
              title="No Pokémon found"
              description="Change your search or filters to find some."
              data-test="species-table__empty-state"
              icon={IconXMark}
            />
          )}
        </Card>
        {species.list?.data.length && !species.hasFailed ? (
          <AppPagination
            scrollToTop
            list={species.list}
          />
        ) : null}
      </AppSection>
    </AuthenticatedLayout>
  );
}
