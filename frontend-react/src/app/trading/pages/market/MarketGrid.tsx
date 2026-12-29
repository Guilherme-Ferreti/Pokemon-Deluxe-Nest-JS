import { IconArrowsExchange, IconFilterOff } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPagination } from '@/shared/components/list/AppPagination';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { toQuery } from '@/shared/lib/query';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';
import { MarketListingCard } from '../../components/MarketListingCard';
import { useMarketFilters } from '../../hooks/useMarketFilters';
import type { useMarketListings } from '../../hooks/useMarketListings';

type MarketGridProps = {
  market: ReturnType<typeof useMarketListings>;
};

export function MarketGrid({ market }: MarketGridProps) {
  const filters = useMarketFilters();

  const hasActiveFilters = Object.keys(toQuery(filters)).length > 0;

  return market.hasFailed ? (
    <AppErrorState
      title="We couldn't load the trade market"
      data-test="market-grid__error-state"
      icon={IconArrowsExchange}
      onRetry={market.reload}
    />
  ) : !market.list ? (
    <AppSkeletonGroup
      className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
      label="Loading the trade market"
    >
      {Array.from({ length: 12 }, (_, index) => (
        <Skeleton
          className="h-72 rounded-xl"
          key={index}
        />
      ))}
    </AppSkeletonGroup>
  ) : market.list.data.length > 0 ? (
    <>
      <ul
        className={cn(
          'grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4 transition-opacity',
          market.isLoading && 'opacity-60',
        )}
        data-test="market-grid"
        aria-busy={market.isLoading}
      >
        {market.list.data.map((listing) => (
          <li key={listing.id}>
            <MarketListingCard listing={listing} />
          </li>
        ))}
      </ul>
      <AppPagination
        list={market.list}
        scrollToTop
      />
    </>
  ) : hasActiveFilters ? (
    <AppEmptyState
      title="No listings match"
      description="Try fewer filters, or check back later: new listings arrive all the time."
      data-test="market-grid__no-match-empty-state"
      icon={IconFilterOff}
    >
      <Button
        variant="outline"
        asChild
      >
        <Link
          data-test="market-grid__clear-filters-link"
          to={routes.trading()}
        >
          Clear filters
        </Link>
      </Button>
    </AppEmptyState>
  ) : (
    <AppEmptyState
      title="No listings yet"
      description="When players list Pokémon for trade, they show up here."
      data-test="market-grid__empty-state"
      icon={IconArrowsExchange}
    />
  );
}
