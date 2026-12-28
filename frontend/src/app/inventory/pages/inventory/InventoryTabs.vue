<template>
  <Tabs
    v-model="selectedTab"
    class="gap-4"
    data-test="inventory-tabs"
  >
    <TabsList class="h-auto max-w-full flex-wrap justify-start">
      <TabsTrigger
        v-for="(label, tab) in tabLabels"
        :key="tab"
        :value="tab"
        :data-test="`inventory-tabs__${tab}-button`"
      >
        {{ label }}
      </TabsTrigger>
    </TabsList>
    <TabsContent value="balls">
      <InventoryItemsGrid
        empty-title="No balls yet"
        empty-description="Buy them in the Shop or earn them from missions."
        shop-tab="balls"
        :items="inventory.pokeballs"
        @select="$emit('select', $event)"
      />
    </TabsContent>
    <TabsContent value="evolution-items">
      <InventoryItemsGrid
        empty-title="No evolution items yet"
        empty-description="Buy them in the Shop or earn them from missions."
        shop-tab="evolution-items"
        :items="inventory.evolutionItems"
        @select="$emit('select', $event)"
      />
    </TabsContent>
    <TabsContent value="tms">
      <InventoryItemsGrid
        empty-title="No TMs yet"
        empty-description="Buy them in the Shop or earn them from missions."
        shop-tab="tms"
        :items="inventory.tms"
        @select="$emit('select', $event)"
      />
    </TabsContent>
    <TabsContent value="boost-stones">
      <InventoryItemsGrid
        empty-title="No boost stones yet"
        empty-description="Earn them from missions."
        :items="inventory.boostStones"
        @select="$emit('select', $event)"
      />
    </TabsContent>
    <TabsContent value="key-items">
      <InventoryItemsGrid
        empty-title="No key items yet"
        empty-description="Earn them from missions."
        :items="inventory.keyItems"
        :is-xp-share-enabled="inventory.isXpShareEnabled"
        @select="$emit('select', $event)"
      />
    </TabsContent>
  </Tabs>
</template>

<script setup lang="ts">
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/composables/useTabInUrl';
import type { Inventory, OwnedItem } from '../../types/inventory';
import InventoryItemsGrid from './InventoryItemsGrid.vue';

defineProps<{
  inventory: Inventory;
}>();

defineEmits<{
  select: [item: OwnedItem];
}>();

const tabLabels = {
  balls: 'Balls',
  'evolution-items': 'Evolution items',
  tms: 'TMs',
  'boost-stones': 'Boost stones',
  'key-items': 'Key items',
};

const selectedTab = useTabInUrl(tabLabels, 'balls');
</script>
