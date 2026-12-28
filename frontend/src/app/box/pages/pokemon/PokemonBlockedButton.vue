<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <span
        tabindex="-1"
        :class="props.class"
      >
        <Button
          v-bind="$attrs"
          type="button"
          variant="outline"
          disabled
        >
          <slot />
        </Button>
      </span>
    </TooltipTrigger>
    <TooltipContent>{{ reason }}</TooltipContent>
  </Tooltip>
</template>

<script setup lang="ts">
import type { HTMLAttributes } from 'vue';
import { Button } from '@/shared/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  reason: string;
  class?: HTMLAttributes['class'];
}>();
</script>
