import { IconUserSearch } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';
import { usePlayer } from '../../hooks/usePlayer';
import { PlayerBadgesCard } from './PlayerBadgesCard';
import { PlayerHeaderCard } from './PlayerHeaderCard';
import { PlayerListingGrid } from './PlayerListingGrid';
import { PlayerStatGrid } from './PlayerStatGrid';

export function PlayerPage() {
  const player = usePlayer();

  const breadcrumbs = [
    { name: 'Players', to: routes.players() },
    {
      name: player.isNotFound ? 'Not found' : (player.data?.name ?? 'Profile'),
    },
  ];

  usePageTitle(player.data?.name);

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      {player.isNotFound ? (
        <AppEmptyState
          title="Player not found"
          description="There's no such player."
          data-test="player__not-found-state"
          icon={IconUserSearch}
        >
          <Button
            asChild
            variant="outline"
          >
            <Link to={routes.players()}>Back to the players</Link>
          </Button>
        </AppEmptyState>
      ) : player.hasFailed ? (
        <AppErrorState
          title="We couldn't load this player"
          data-test="player__error-state"
          icon={IconUserSearch}
          onRetry={player.reload}
        />
      ) : player.data ? (
        <div
          className={cn(
            'flex flex-col gap-6 transition-opacity',
            player.isLoading && 'opacity-60',
          )}
          aria-busy={player.isLoading}
        >
          <PlayerHeaderCard player={player.data} />
          <PlayerStatGrid player={player.data} />
          <PlayerBadgesCard regions={player.data.regions} />
          <PlayerListingGrid listings={player.data.listings} />
        </div>
      ) : (
        <AppSkeletonGroup
          className="flex flex-col gap-6"
          label="Loading the player"
        >
          <Skeleton className="h-26 rounded-xl" />
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton
                className="h-28 rounded-xl"
                key={index}
              />
            ))}
          </div>
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </AppSkeletonGroup>
      )}
    </AuthenticatedLayout>
  );
}
