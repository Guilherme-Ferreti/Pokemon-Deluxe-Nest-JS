<template>
  <ul
    v-if="items.length > 0"
    class="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-4"
    data-test="inventory-items-grid"
  >
    <li
      v-for="item in items"
      :key="item.id"
    >
      <InventoryItemTile
        :item="item"
        :is-xp-share-enabled="isXpShareEnabled"
        @click="$emit('select', item)"
      />
    </li>
  </ul>
  <Card v-else>
    <AppEmptyState
      data-test="inventory-items-grid__empty-state"
      :icon="IconBackpack"
      :title="emptyTitle"
      :description="emptyDescription"
    >
      <Button
        v-if="shopTab"
        as-child
      >
        <RouterLink
          data-test="inventory-items-grid__shop-link"
          :to="{ name: 'shop', query: { tab: shopTab } }"
        >
          Go to the Shop
        </RouterLink>
      </Button>
    </AppEmptyState>
  </Card>
</template>

<script setup lang="ts">
import { IconBackpack } from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import type { OwnedItem } from '../../types/inventory';
import InventoryItemTile from './InventoryItemTile.vue';

defineProps<{
  items: OwnedItem[];
  emptyTitle: string;
  emptyDescription: string;
  shopTab?: string;
  isXpShareEnabled?: boolean;
}>();

defineEmits<{
  select: [item: OwnedItem];
}>();
</script>
