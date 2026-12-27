<template>
  <div
    class="animate-in delay-300 fill-mode-backwards fade-in"
    role="status"
    :aria-label="label"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
}>();
</script>
