<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppEmptyState
      v-if="listing.isNotFound"
      title="Listing not found"
      description="There's no such listing on the trade market."
      data-test="trade-listing__not-found-state"
      :icon="IconArrowsExchange"
    >
      <Button
        as-child
        variant="outline"
      >
        <RouterLink :to="{ name: 'trading' }"
          >Go to the trade market</RouterLink
        >
      </Button>
    </AppEmptyState>
    <AppErrorState
      v-else-if="listing.hasFailed"
      title="We couldn't load this listing"
      data-test="trade-listing__error-state"
      :icon="IconArrowsExchange"
      @retry="listing.reload"
    />
    <div
      v-else-if="listing.data"
      class="flex flex-col gap-6"
    >
      <TradeListingHero :listing="listing.data" />
      <TradeOfferList :listing="listing.data" />
    </div>
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-6"
      label="Loading the listing"
    >
      <Skeleton class="h-72 rounded-xl" />
      <Skeleton class="h-36 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconArrowsExchange } from '@tabler/icons-vue';
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { setPageTitle } from '@/shared/lib/page-title';
import { useTradeListing } from '../../composables/useTradeListing';
import TradeListingHero from './TradeListingHero.vue';
import TradeOfferList from './TradeOfferList.vue';

const listing = useTradeListing();

const pokemonName = computed(() => listing.data?.pokemon.name);

const breadcrumbs = computed(() => [
  { name: 'Trade market', to: { name: 'trading' } },
  {
    name: listing.isNotFound ? 'Not found' : (pokemonName.value ?? 'Listing'),
  },
]);

watch(pokemonName, (name) => setPageTitle(name));
</script>
