<template>
  <ol
    class="flex flex-wrap items-center gap-1"
    aria-label="Elite Four progress"
    data-test="elite-four-steps"
  >
    <li
      v-for="(step, index) in steps"
      :key="index"
      class="flex items-center gap-1"
    >
      <IconChevronRight
        v-if="index > 0"
        class="size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <Badge
        class="rounded-full"
        :class="{
          'text-muted-foreground': step.isBeaten,
          'border-foreground font-semibold': step.isCurrent,
        }"
        :variant="step.isCurrent ? 'outline' : 'secondary'"
        :aria-current="step.isCurrent ? 'step' : undefined"
      >
        {{ step.name }}
        <IconCheck
          v-if="step.isBeaten"
          aria-label="beaten"
        />
      </Badge>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { IconCheck, IconChevronRight } from '@tabler/icons-vue';
import { Badge } from '@/shared/components/ui/badge';
import type { BattleEliteFourRun } from '../../types/battle';

defineProps<{
  steps: BattleEliteFourRun['steps'];
}>();
</script>
