<template>
  <section
    class="flex flex-col gap-1.5"
    :aria-labelledby="headingId"
  >
    <h3
      :id="headingId"
      class="text-xxs font-bold tracking-wider text-muted-foreground uppercase"
    >
      {{ heading }}
    </h3>
    <slot />
  </section>
</template>

<script setup lang="ts">
import { useId } from 'vue';

defineProps<{
  heading: string;
}>();

const headingId = useId();
</script>
