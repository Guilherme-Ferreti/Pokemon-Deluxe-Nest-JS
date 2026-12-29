import { IconArrowsExchange } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { routes } from '@/shared/lib/routes';
import { useTradeListing } from '../../hooks/useTradeListing';
import { TradeListingHero } from './TradeListingHero';
import { TradeOfferList } from './TradeOfferList';
import { ReloadListingContext } from '../../hooks/useReloadListing';

export function ListingPage() {
  const listing = useTradeListing();

  const pokemonName = listing.data?.pokemon.name;

  const breadcrumbs = [
    { name: 'Trade market', to: routes.trading() },
    {
      name: listing.isNotFound ? 'Not found' : (pokemonName ?? 'Listing'),
    },
  ];

  usePageTitle(pokemonName);

  return (
    <ReloadListingContext value={listing.reload}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        {listing.isNotFound ? (
          <AppEmptyState
            title="Listing not found"
            description="There's no such listing on the trade market."
            data-test="trade-listing__not-found-state"
            icon={IconArrowsExchange}
          >
            <Button
              asChild
              variant="outline"
            >
              <Link to={routes.trading()}>Go to the trade market</Link>
            </Button>
          </AppEmptyState>
        ) : listing.hasFailed ? (
          <AppErrorState
            title="We couldn't load this listing"
            data-test="trade-listing__error-state"
            icon={IconArrowsExchange}
            onRetry={listing.reload}
          />
        ) : listing.data ? (
          <div className="flex flex-col gap-6">
            <TradeListingHero listing={listing.data} />
            <TradeOfferList listing={listing.data} />
          </div>
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-6"
            label="Loading the listing"
          >
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-36 rounded-xl" />
          </AppSkeletonGroup>
        )}
      </AuthenticatedLayout>
    </ReloadListingContext>
  );
}
