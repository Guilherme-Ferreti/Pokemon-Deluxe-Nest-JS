<template>
  <component
    :is="to ? RouterLink : 'span'"
    :to="to"
    :aria-disabled="to ? undefined : true"
    :class="{ relative: notice }"
  >
    <component
      :is="icon"
      v-if="icon"
    />
    <span>{{ title }}</span>
    <template v-if="notice">
      <span
        class="absolute top-1 right-1 hidden size-2 rounded-full bg-primary group-data-[collapsible=icon]:block"
        aria-hidden="true"
      />
      <Tooltip>
        <TooltipTrigger as-child>
          <span
            class="ml-auto size-2 shrink-0 rounded-full bg-primary group-data-[collapsible=icon]:hidden"
            data-test="app-nav-link__notice-indicator"
          />
        </TooltipTrigger>
        <TooltipContent side="right">{{ notice }}</TooltipContent>
      </Tooltip>
      <span class="sr-only">({{ notice }})</span>
    </template>
  </component>
</template>

<script setup lang="ts">
import type { Icon } from '@tabler/icons-vue';
import { RouterLink, type RouteLocationRaw } from 'vue-router';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

defineProps<{
  title: string;
  /** Leave out while the page doesn't exist, to show the link as disabled. */
  to?: RouteLocationRaw;
  icon?: Icon;
  /** Something waits in the page: shows a dot. */
  notice?: string;
}>();
</script>
