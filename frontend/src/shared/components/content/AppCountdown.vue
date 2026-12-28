<template>
  <div class="flex flex-col items-center gap-2">
    <span class="flex items-center gap-1 text-xs text-muted-foreground">
      <IconClock class="size-4" />
      <span class="min-w-[12ch] tabular-nums">
        {{ days }}d {{ hours }}h {{ minutes }}m {{ seconds }}s
      </span>
    </span>
    <div class="flex w-full items-center justify-between gap-2">
      <Progress
        aria-label="Time elapsed"
        :model-value="progress"
      />
      <span class="w-[4ch] text-center text-xs text-muted-foreground">
        {{ Math.floor(progress) }}%
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { IconClock } from '@tabler/icons-vue';
import { useNow } from '@vueuse/core';
import { computed, watch } from 'vue';
import { Progress } from '@/shared/components/ui/progress';

const props = defineProps<{
  startDate: Date;
  endDate: Date;
}>();

const emit = defineEmits<{
  complete: [];
}>();

const SECOND_IN_MS = 1000;

const now = useNow({ interval: SECOND_IN_MS });

const secondsLeft = computed(() =>
  Math.max(
    Math.ceil((props.endDate.getTime() - now.value.getTime()) / SECOND_IN_MS),
    0,
  ),
);

const days = computed(() => Math.floor(secondsLeft.value / 86_400));
const hours = computed(() => Math.floor((secondsLeft.value % 86_400) / 3600));
const minutes = computed(() => Math.floor((secondsLeft.value % 3600) / 60));
const seconds = computed(() => secondsLeft.value % 60);

const progress = computed(() => {
  if (secondsLeft.value === 0) return 100;

  const start = props.startDate.getTime();
  const elapsed = now.value.getTime() - start;
  const duration = props.endDate.getTime() - start;

  return Math.min(Math.max((elapsed / duration) * 100, 0), 100);
});

watch(
  () => secondsLeft.value === 0,
  (isComplete) => {
    if (isComplete) emit('complete');
  },
  { immediate: true },
);
</script>
