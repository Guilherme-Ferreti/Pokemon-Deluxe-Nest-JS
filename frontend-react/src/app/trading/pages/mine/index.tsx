import { IconArrowsExchange } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useApiData } from '@/shared/hooks/useApiData';
import { useTabInUrl } from '@/shared/hooks/useTabInUrl';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import type { MyTrades } from '../../types/trade';
import { MyListingList } from './MyListingList';
import { MyOfferList } from './MyOfferList';
import { TradeHistoryList } from './TradeHistoryList';
import { toOptions } from '@/shared/lib/labels';

const breadcrumbs = [
  { name: 'Trade market', to: routes.trading() },
  { name: 'My trades' },
];

const tabLabels = {
  listings: 'My listings',
  offers: 'My offers',
  history: 'History',
};

export function MinePage() {
  const trades = useApiData<MyTrades>('/trading/mine');

  const [selectedTab, selectTab] = useTabInUrl(tabLabels, 'listings');

  const { data } = trades;

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="My trades"
        description="Your listings, the offers you've made, and everything that's finished."
      />
      {trades.hasFailed ? (
        <AppErrorState
          title="We couldn't load your trades"
          data-test="my-trades__error-state"
          icon={IconArrowsExchange}
          onRetry={trades.reload}
        />
      ) : !data ? (
        <AppSkeletonGroup
          className="flex flex-col gap-4"
          label="Loading your trades"
        >
          <Skeleton className="h-9 w-72 rounded-lg" />
          <Skeleton className="h-64 rounded-xl" />
        </AppSkeletonGroup>
      ) : (
        <Tabs
          className="gap-4"
          value={selectedTab}
          onValueChange={selectTab}
          data-test="my-trades-tabs"
        >
          <TabsList className="h-auto max-w-full flex-wrap justify-start">
            {toOptions(tabLabels).map(({ value: tab, label }) => (
              <TabsTrigger
                key={tab}
                value={tab}
                data-test={`my-trades-tabs__${tab}-button`}
              >
                {label}{' '}
                {tab !== 'history' && (
                  <Badge
                    className="tabular-nums"
                    variant="secondary"
                  >
                    {data[tab].length}
                  </Badge>
                )}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="listings">
            <MyListingList listings={data.listings} />
          </TabsContent>
          <TabsContent value="offers">
            <MyOfferList offers={data.offers} />
          </TabsContent>
          <TabsContent value="history">
            <TradeHistoryList history={data.history} />
          </TabsContent>
        </Tabs>
      )}
    </AuthenticatedLayout>
  );
}
