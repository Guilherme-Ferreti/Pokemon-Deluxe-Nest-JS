<template>
  <Button
    :variant="variant"
    :size="size"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <Spinner v-if="loading" />
    <slot />
  </Button>
</template>

<script setup lang="ts">
import { Button, type ButtonVariants } from '@/shared/components/ui/button';
import { Spinner } from '@/shared/components/ui/spinner';

defineProps<{
  variant?: ButtonVariants['variant'];
  size?: ButtonVariants['size'];
  loading?: boolean;
  disabled?: boolean;
}>();
</script>
