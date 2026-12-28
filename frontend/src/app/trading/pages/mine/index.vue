<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="My trades"
      description="Your listings, the offers you've made, and everything that's finished."
    />
    <AppErrorState
      v-if="trades.hasFailed"
      title="We couldn't load your trades"
      data-test="my-trades__error-state"
      :icon="IconArrowsExchange"
      @retry="trades.reload"
    />
    <AppSkeletonGroup
      v-else-if="!trades.data"
      class="flex flex-col gap-4"
      label="Loading your trades"
    >
      <Skeleton class="h-9 w-72 rounded-lg" />
      <Skeleton class="h-64 rounded-xl" />
    </AppSkeletonGroup>
    <Tabs
      v-else
      v-model="selectedTab"
      class="gap-4"
      data-test="my-trades-tabs"
    >
      <TabsList class="h-auto max-w-full flex-wrap justify-start">
        <TabsTrigger
          v-for="(label, tab) in tabLabels"
          :key="tab"
          :value="tab"
          :data-test="`my-trades-tabs__${tab}-button`"
        >
          {{ label }}
          <Badge
            v-if="tab !== 'history'"
            variant="secondary"
            class="tabular-nums"
          >
            {{ trades.data[tab].length }}
          </Badge>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="listings">
        <MyListingList :listings="trades.data.listings" />
      </TabsContent>
      <TabsContent value="offers">
        <MyOfferList :offers="trades.data.offers" />
      </TabsContent>
      <TabsContent value="history">
        <TradeHistoryList :history="trades.data.history" />
      </TabsContent>
    </Tabs>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Skeleton } from '@/shared/components/ui/skeleton';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useApiData } from '@/shared/composables/useApiData';
import { useTabInUrl } from '@/shared/composables/useTabInUrl';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import type { MyTrades } from '../../types/trade';
import MyListingList from './MyListingList.vue';
import MyOfferList from './MyOfferList.vue';
import TradeHistoryList from './TradeHistoryList.vue';

const breadcrumbs = [
  { name: 'Trade market', to: { name: 'trading' } },
  { name: 'My trades' },
];

const tabLabels = {
  listings: 'My listings',
  offers: 'My offers',
  history: 'History',
};

const trades = useApiData<MyTrades>(() => '/trading/mine');
const selectedTab = useTabInUrl(tabLabels, 'listings');
</script>
