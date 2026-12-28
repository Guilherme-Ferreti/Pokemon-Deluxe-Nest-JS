<template>
  <span class="tabular-nums">{{ formattedTimeLeft }}</span>
</template>

<script setup lang="ts">
import { useNow } from '@vueuse/core';
import { computed, watch } from 'vue';

const props = defineProps<{
  resetsAt: string;
}>();

const emit = defineEmits<{
  complete: [];
}>();

const SECOND_IN_MS = 1000;

const now = useNow({ interval: SECOND_IN_MS });

const secondsLeft = computed(() =>
  Math.max(
    Math.ceil(
      (new Date(props.resetsAt).getTime() - now.value.getTime()) / SECOND_IN_MS,
    ),
    0,
  ),
);

const formattedTimeLeft = computed(() =>
  [
    Math.floor(secondsLeft.value / 3600),
    Math.floor((secondsLeft.value % 3600) / 60),
    secondsLeft.value % 60,
  ]
    .map((part) => String(part).padStart(2, '0'))
    .join(':'),
);

watch(
  () => secondsLeft.value === 0,
  (isComplete) => {
    if (isComplete) emit('complete');
  },
);
</script>
