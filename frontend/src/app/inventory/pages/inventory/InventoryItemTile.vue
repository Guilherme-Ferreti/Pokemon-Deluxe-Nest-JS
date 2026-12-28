<template>
  <button
    type="button"
    class="relative flex size-full cursor-pointer flex-col items-center gap-2 rounded-xl border bg-card px-3 pt-5 pb-4 text-center transition-colors hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
    :data-test="`inventory-item-${item.slug}-tile`"
  >
    <Badge
      v-if="isXpShare(item)"
      variant="secondary"
      class="absolute top-2 right-2"
      :class="
        isXpShareEnabled &&
        'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300'
      "
      :data-test="`inventory-item-${item.slug}-tile__xp-share-indicator`"
    >
      {{ isXpShareEnabled ? 'On' : 'Off' }}
    </Badge>
    <Badge
      v-else
      variant="secondary"
      class="absolute top-2 right-2 tabular-nums"
    >
      x{{ formatNumber(item.quantity) }}
    </Badge>
    <ItemSprite
      class="size-10"
      :name="item.name"
      :url="item.sprite"
    />
    <span class="text-sm font-medium">{{ item.name }}</span>
  </button>
</template>

<script setup lang="ts">
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { formatNumber } from '@/shared/lib/utils';
import { isXpShare } from '../../lib/xp-share';
import type { OwnedItem } from '../../types/inventory';

defineProps<{
  item: OwnedItem;
  isXpShareEnabled?: boolean;
}>();
</script>
