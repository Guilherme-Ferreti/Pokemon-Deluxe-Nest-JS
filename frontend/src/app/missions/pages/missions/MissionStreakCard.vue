<template>
  <Card
    class="flex-row flex-wrap items-center justify-between gap-4 px-6"
    data-test="mission-streak-card"
  >
    <div class="flex flex-col gap-0.5">
      <span class="font-semibold tabular-nums">
        Streak: {{ countOf(streak, 'day') }}
      </span>
      <span class="text-sm text-muted-foreground">
        Finish all 3 dailies every day. Every {{ bonusEvery }} days in a row
        gives a bonus boost stone.
      </span>
    </div>
    <div
      class="flex gap-1.5"
      role="img"
      :aria-label="`${filledDots} of ${bonusEvery} days toward the streak bonus`"
    >
      <span
        v-for="dot in bonusEvery"
        :key="dot"
        class="size-3.5 rounded-full border-2"
        :class="
          dot <= filledDots
            ? 'border-green-600 bg-green-600 dark:border-green-400 dark:bg-green-400'
            : 'border-border'
        "
      />
    </div>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Card } from '@/shared/components/ui/card';
import { countOf } from '@/shared/lib/utils';

const props = defineProps<{
  streak: number;
  bonusEvery: number;
}>();

/** On the day of a bonus every dot is filled. */
const filledDots = computed(() =>
  props.streak === 0 ? 0 : ((props.streak - 1) % props.bonusEvery) + 1,
);
</script>
