import { IconXMark } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { AppPagination } from '@/shared/components/list/AppPagination';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';
import { useMovesList } from '../../hooks/useMovesList';
import { MovesSearchForm } from './MovesSearchForm';
import { MovesTable } from './MovesTable';

const breadcrumbs = [
  { name: 'Attackdex', to: routes.attackdex() },
  { name: 'List' },
];

export function AttackdexPage() {
  const moves = useMovesList();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Attackdex"
        description="Below is a list of all moves in the game."
      />
      <p>
        Moves marked with a <span className="font-extrabold">Z</span> are
        Z-Moves. <br /> Moves marked with a{' '}
        <span className="font-extrabold">D</span> are Dynamax Moves.
      </p>
      <AppSection>
        <Card className="gap-4 p-4">
          <MovesSearchForm />
          {moves.hasFailed ? (
            <AppErrorState
              title="We couldn't load the Attackdex"
              data-test="moves-table__error-state"
              icon={IconXMark}
              onRetry={moves.reload}
            />
          ) : !moves.list ? (
            <AppSkeletonGroup
              className="flex flex-col gap-3"
              label="Loading the Attackdex"
            >
              {Array.from({ length: 10 }, (_, index) => (
                <Skeleton
                  className="h-9"
                  key={index}
                />
              ))}
            </AppSkeletonGroup>
          ) : moves.list.data.length > 0 ? (
            <MovesTable
              className={cn(
                'transition-opacity',
                moves.isLoading && 'opacity-60',
              )}
              aria-busy={moves.isLoading}
              moves={moves.list.data}
            />
          ) : (
            <AppEmptyState
              title="No moves found"
              description="Change your search or filters to find some."
              data-test="moves-table__empty-state"
              icon={IconXMark}
            />
          )}
        </Card>
        {moves.list?.data.length && !moves.hasFailed ? (
          <AppPagination
            scrollToTop
            list={moves.list}
          />
        ) : null}
      </AppSection>
    </AuthenticatedLayout>
  );
}
