<template>
  <AppEmptyState
    description="Please try again in a moment."
    :title="title"
    :icon="icon"
  >
    <Button
      type="button"
      variant="outline"
      @click="emit('retry')"
    >
      Try again
    </Button>
  </AppEmptyState>
</template>

<script setup lang="ts">
import type { Icon } from '@tabler/icons-vue';
import { Button } from '@/shared/components/ui/button';
import AppEmptyState from './AppEmptyState.vue';

defineProps<{
  title: string;
  icon: Icon;
}>();

const emit = defineEmits<{
  retry: [];
}>();
</script>
