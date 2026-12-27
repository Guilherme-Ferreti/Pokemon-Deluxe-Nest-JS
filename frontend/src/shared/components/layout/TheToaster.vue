<template>
  <Toaster
    position="bottom-right"
    class="the-toaster"
    :theme="mode === 'dark' ? 'dark' : 'light'"
    :expand="true"
    :duration="7000"
  />
</template>

<script setup lang="ts">
import 'vue-sonner/style.css';
import { useColorMode } from '@vueuse/core';
import { Toaster } from '@/shared/components/ui/sonner';

const mode = useColorMode();
</script>

<style>
@reference '@/css/app.css';

.the-toaster [data-sonner-toast] {
  @apply overflow-y-hidden;

  &::before {
    @apply absolute left-0 h-full w-1 content-[''];
  }

  &[data-type='success'] {
    &::before {
      @apply bg-(--success-text);
    }

    & [data-icon],
    [data-title] {
      @apply text-(--success-text);
    }
  }

  &[data-type='error'] {
    &::before {
      @apply bg-(--error-text);
    }

    & [data-icon],
    [data-title] {
      @apply text-(--error-text);
    }
  }

  &[data-type='info'] {
    &::before {
      @apply bg-(--info-text);
    }

    & [data-icon],
    [data-title] {
      @apply text-(--info-text);
    }
  }

  &[data-type='warning'] {
    &::before {
      @apply bg-(--warning-text);
    }

    & [data-icon],
    [data-title] {
      @apply text-(--warning-text);
    }
  }
}
</style>
