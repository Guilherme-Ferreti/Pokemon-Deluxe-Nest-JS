<template>
  <section
    class="flex flex-col gap-2"
    data-test="battle-payout-reward"
    :aria-labelledby="titleId"
  >
    <h3
      :id="titleId"
      class="text-sm font-semibold"
    >
      Your rewards
    </h3>
    <div class="flex items-center gap-3 rounded-lg border px-3 py-2.5">
      <IconCoins
        class="size-6 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <div class="flex flex-col gap-0.5">
        <strong class="text-lg tabular-nums">
          + {{ formatMoney(payout.amount) }}
        </strong>
        <span
          v-if="payout.amount < payout.fullAmount"
          class="text-xs text-muted-foreground"
        >
          Reduced from {{ formatMoney(payout.fullAmount) }}: your team outlevels
          {{ trainerName }}.
        </span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { IconCoins } from '@tabler/icons-vue';
import { useId } from 'vue';
import { formatMoney } from '@/shared/lib/utils';
import type { BattlePayout } from '../../types/battle';

defineProps<{
  payout: BattlePayout;
  trainerName: string;
}>();

const titleId = useId();
</script>
