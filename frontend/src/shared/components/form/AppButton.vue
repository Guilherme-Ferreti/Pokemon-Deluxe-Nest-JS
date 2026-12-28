<template>
  <Button
    class="relative disabled:delay-200"
    :class="{ 'disabled:opacity-100': loading }"
    :variant="variant"
    :size="size"
    :disabled="disabled || loading"
    :aria-busy="loading"
  >
    <span
      class="inline-flex items-center justify-center gap-[inherit] has-[>svg]:-mx-1"
      :class="{ 'opacity-0 transition-opacity delay-200': loading }"
    >
      <slot />
    </span>
    <span
      v-if="loading"
      class="absolute inset-0 flex animate-in items-center justify-center delay-200 fill-mode-backwards fade-in"
    >
      <Spinner />
    </span>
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
