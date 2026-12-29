import { Link } from 'react-router';
import { AppSection } from '@/shared/components/content/AppSection';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Button } from '@/shared/components/ui/button';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useMarketListings } from '../../hooks/useMarketListings';
import { MarketGrid } from './MarketGrid';
import { MarketSearchForm } from './MarketSearchForm';
import { RecentTradesCard } from './RecentTradesCard';
import { TradeListingCreateButton } from './TradeListingCreateButton';

const breadcrumbs = [
  { name: 'Trading', to: routes.trading() },
  { name: 'Market' },
];

export function MarketPage() {
  const market = useMarketListings();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Trade market"
        description="Offer your Pokémon and items for Pokémon other players have listed."
      >
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            asChild
          >
            <Link
              data-test="trade-market__my-trades-link"
              to={routes.myTrades()}
            >
              My trades
            </Link>
          </Button>
          <TradeListingCreateButton onListed={market.reload} />
        </div>
      </AppPageHeader>
      <AppSection>
        <MarketSearchForm />
        <MarketGrid market={market} />
      </AppSection>
      <RecentTradesCard />
    </AuthenticatedLayout>
  );
}
