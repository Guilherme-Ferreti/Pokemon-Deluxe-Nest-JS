import { IconUserSearch } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { AppPagination } from '@/shared/components/list/AppPagination';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { cn } from '@/shared/lib/utils';
import { usePlayersFilters } from '../../hooks/usePlayersFilters';
import { usePlayersList } from '../../hooks/usePlayersList';
import { PlayerList } from './PlayerList';
import { PlayerSearchForm } from './PlayerSearchForm';

const breadcrumbs = [{ name: 'Players' }];

export function PlayersPage() {
  const filters = usePlayersFilters();

  const players = usePlayersList();

  function getDescription() {
    if (!filters.search || !players.list) {
      return 'Find other players by name. Newest players first.';
    }

    const { total } = players.list;

    return `${total} ${total === 1 ? 'player' : 'players'} found`;
  }

  const description = getDescription();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Players"
        description={description}
      >
        <PlayerSearchForm />
      </AppPageHeader>
      <AppSection>
        {players.hasFailed ? (
          <AppErrorState
            title="We couldn't load the players"
            data-test="player-list__error-state"
            icon={IconUserSearch}
            onRetry={players.reload}
          />
        ) : !players.list ? (
          <AppSkeletonGroup
            className="flex flex-col gap-2"
            label="Loading the players"
          >
            {Array.from({ length: 10 }, (_, index) => (
              <Skeleton
                className="h-15"
                key={index}
              />
            ))}
          </AppSkeletonGroup>
        ) : players.list.data.length > 0 ? (
          <>
            <PlayerList
              className={cn(
                'transition-opacity',
                players.isLoading && 'opacity-60',
              )}
              aria-busy={players.isLoading}
              players={players.list.data}
            />
            <AppPagination
              scrollToTop
              list={players.list}
            />
          </>
        ) : (
          <AppEmptyState
            description="Check the spelling, or search for part of the name."
            data-test="player-list__empty-state"
            icon={IconUserSearch}
            title={
              filters.search
                ? `No players named "${filters.search}"`
                : 'No players found'
            }
          />
        )}
      </AppSection>
    </AuthenticatedLayout>
  );
}
