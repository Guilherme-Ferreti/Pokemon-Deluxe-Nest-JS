<template>
  <component
    :is="to ? RouterLink : 'span'"
    :to="to"
    :aria-disabled="to ? undefined : true"
  >
    <component
      :is="icon"
      v-if="icon"
    />
    <span>{{ title }}</span>
  </component>
</template>

<script setup lang="ts">
import type { Icon } from '@tabler/icons-vue';
import { RouterLink, type RouteLocationRaw } from 'vue-router';

defineProps<{
  title: string;
  /** Leave out while the page doesn't exist, to show the link as disabled. */
  to?: RouteLocationRaw;
  icon?: Icon;
}>();
</script>
