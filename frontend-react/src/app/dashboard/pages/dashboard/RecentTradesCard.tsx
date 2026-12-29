import { Link } from 'react-router';
import { RecentTradesList } from '@/app/trading/components/RecentTradesList';
import type { RecentTrade } from '@/app/trading/types/trade';
import { Button } from '@/shared/components/ui/button';
import { useApiData } from '@/shared/hooks/useApiData';
import { routes } from '@/shared/lib/routes';
import { DashboardCard } from './DashboardCard';

export function RecentTradesCard() {
  const trades = useApiData<RecentTrade[]>('/dashboard/recent-trades');

  return (
    <DashboardCard
      title="Recent trades"
      data-test="recent-trades-card"
      source={trades}
      skeletonRows={5}
      action={
        <Button
          className="h-auto p-0"
          variant="link"
          size="sm"
          asChild
        >
          <Link to={routes.trading()}>Trade market</Link>
        </Button>
      }
    >
      {trades.data ? <RecentTradesList trades={trades.data} /> : null}
    </DashboardCard>
  );
}
