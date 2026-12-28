<template>
  <Tabs
    v-model="selectedTab"
    class="gap-4"
    data-test="shop-tabs"
  >
    <TabsList>
      <TabsTrigger
        v-for="(label, tab) in tabLabels"
        :key="tab"
        :value="tab"
        :data-test="`shop-tabs__${tab}-button`"
      >
        {{ label }}
      </TabsTrigger>
    </TabsList>
    <TabsContent value="balls">
      <ShopItemsList>
        <ShopItemRow
          v-for="pokeball in shop.pokeballs"
          :key="pokeball.id"
          :item="pokeball"
          :max-stack="shop.maxStack"
          :confirm-purchase-over="shop.confirmPurchaseOver"
          @refresh="$emit('refresh')"
        >
          {{ pokeball.description }}
        </ShopItemRow>
      </ShopItemsList>
    </TabsContent>
    <TabsContent value="evolution-items">
      <ShopItemsList>
        <ShopItemRow
          v-for="evolutionItem in shop.evolutionItems"
          :key="evolutionItem.id"
          :item="evolutionItem"
          :max-stack="shop.maxStack"
          :confirm-purchase-over="shop.confirmPurchaseOver"
          @refresh="$emit('refresh')"
        >
          {{ evolutionItem.description }}
        </ShopItemRow>
      </ShopItemsList>
    </TabsContent>
    <TabsContent value="tms">
      <ShopItemsList>
        <ShopItemRow
          v-for="tm in shop.tms"
          :key="tm.id"
          :item="tm"
          :max-stack="shop.maxStack"
          :confirm-purchase-over="shop.confirmPurchaseOver"
          @refresh="$emit('refresh')"
        >
          <div class="flex items-center gap-2">
            <PokemonTypeBadges :types="[tm.type]" />
            Power {{ tm.power ?? '—' }}
          </div>
        </ShopItemRow>
      </ShopItemsList>
    </TabsContent>
  </Tabs>
</template>

<script setup lang="ts">
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/composables/useTabInUrl';
import type { Shop } from '../../types/shop';
import ShopItemRow from './ShopItemRow.vue';
import ShopItemsList from './ShopItemsList.vue';

defineProps<{
  shop: Shop;
}>();

defineEmits<{
  refresh: [];
}>();

const tabLabels = {
  balls: 'Balls',
  'evolution-items': 'Evolution items',
  tms: "Today's TMs",
};

const selectedTab = useTabInUrl(tabLabels, 'balls');
</script>
