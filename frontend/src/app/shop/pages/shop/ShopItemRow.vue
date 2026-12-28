<template>
  <li
    class="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3"
    :data-test="`shop-item-${item.slug}-row`"
  >
    <div class="flex min-w-0 flex-[1_1_16rem] items-center gap-3">
      <ItemSprite
        class="shrink-0"
        :name="item.name"
        :url="item.sprite"
      />
      <div class="flex min-w-0 flex-col gap-0.5">
        <span class="font-semibold">{{ item.name }}</span>
        <div class="text-sm text-muted-foreground">
          <slot />
        </div>
      </div>
    </div>
    <div
      class="ml-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
    >
      <span class="text-xs text-muted-foreground">
        You own: {{ item.ownedQuantity }}
      </span>
      <ShopItemBuyForm
        :item="item"
        :max-stack="maxStack"
        :confirm-purchase-over="confirmPurchaseOver"
        @refresh="$emit('refresh')"
      />
    </div>
  </li>
</template>

<script setup lang="ts">
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import type { BuyableItem } from '../../types/shop';
import ShopItemBuyForm from './ShopItemBuyForm.vue';

defineProps<{
  item: BuyableItem;
  maxStack: number;
  confirmPurchaseOver: number;
}>();

defineEmits<{
  refresh: [];
}>();
</script>
