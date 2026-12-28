<template>
  <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
    <span class="text-muted-foreground">Reward:</span>
    <MoneyAmount
      v-if="reward.money > 0"
      class="font-medium"
      :amount="reward.money"
    />
    <span
      v-for="item in reward.items"
      :key="item.label"
      class="inline-flex items-center gap-1"
    >
      <ItemSprite
        v-if="item.sprite"
        class="size-6"
        :name="item.label"
        :url="item.sprite"
      />
      {{ item.label }}
    </span>
  </div>
</template>

<script setup lang="ts">
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import type { MissionReward } from '../../types/missions';

defineProps<{
  reward: MissionReward;
}>();
</script>
