<template>
  <img
    loading="lazy"
    :class="cn('size-24 shrink-0', props.class)"
    :src="url ?? undefined"
    :alt="name"
  />
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { cn } from '@/shared/lib/utils';

const props = defineProps<{
  url: string | null;
  name: string;
  class?: HTMLAttributes['class'];
}>();
</script>
