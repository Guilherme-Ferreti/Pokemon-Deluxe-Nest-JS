<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Trade market"
      description="Offer your Pokémon and items for Pokémon other players have listed."
    >
      <div class="flex flex-wrap gap-2">
        <Button
          variant="outline"
          as-child
        >
          <RouterLink
            data-test="trade-market__my-trades-link"
            :to="{ name: 'my-trades' }"
          >
            My trades
          </RouterLink>
        </Button>
        <TradeListingCreateButton @listed="market.reload" />
      </div>
    </AppPageHeader>
    <AppSection>
      <MarketSearchForm />
      <MarketGrid :market="market" />
    </AppSection>
    <RecentTradesCard />
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import AppSection from '@/shared/components/content/AppSection.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Button } from '@/shared/components/ui/button';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useMarketListings } from '../../composables/useMarketListings';
import MarketGrid from './MarketGrid.vue';
import MarketSearchForm from './MarketSearchForm.vue';
import RecentTradesCard from './RecentTradesCard.vue';
import TradeListingCreateButton from './TradeListingCreateButton.vue';

const breadcrumbs = [
  { name: 'Trading', to: { name: 'trading' } },
  { name: 'Market' },
];

const market = useMarketListings();
</script>
