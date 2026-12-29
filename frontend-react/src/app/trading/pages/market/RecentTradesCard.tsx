import { IconArrowsExchange } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useApiData } from '@/shared/hooks/useApiData';
import { RecentTradesList } from '../../components/RecentTradesList';
import type { RecentTrade } from '../../types/trade';

export function RecentTradesCard() {
  const recentTrades = useApiData<RecentTrade[]>('/trading/recent-trades');

  return (
    <section
      className="flex flex-col gap-2"
      data-test="recent-trades-card"
    >
      <h2 className="text-base font-semibold">Recent trades</h2>
      {recentTrades.hasFailed ? (
        <AppErrorState
          title="We couldn't load the recent trades"
          data-test="recent-trades-card__error-state"
          icon={IconArrowsExchange}
          onRetry={recentTrades.reload}
        />
      ) : !recentTrades.data ? (
        <AppSkeletonGroup label="Loading the recent trades">
          <Skeleton className="h-64 rounded-xl" />
        </AppSkeletonGroup>
      ) : (
        <Card className="gap-0 py-2">
          <RecentTradesList trades={recentTrades.data} />
        </Card>
      )}
    </section>
  );
}
