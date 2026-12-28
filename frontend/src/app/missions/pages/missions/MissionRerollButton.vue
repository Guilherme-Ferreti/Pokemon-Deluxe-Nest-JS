<template>
  <Tooltip v-if="isUsed">
    <TooltipTrigger as-child>
      <span tabindex="0">
        <Button
          v-bind="$attrs"
          type="button"
          variant="ghost"
          disabled
        >
          <IconRefresh />
          Reroll
        </Button>
      </span>
    </TooltipTrigger>
    <TooltipContent>One reroll per day</TooltipContent>
  </Tooltip>
  <AppButton
    v-else
    v-bind="$attrs"
    type="button"
    variant="ghost"
    :loading="actions.busyId === mission.id"
    :disabled="!!actions.busyId"
    @click="actions.reroll(mission)"
  >
    <IconRefresh v-if="actions.busyId !== mission.id" />
    Reroll
  </AppButton>
</template>

<script setup lang="ts">
import { IconRefresh } from '@tabler/icons-vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Button } from '@/shared/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { useMissionActions } from '../../composables/useMissions';
import type { Mission } from '../../types/missions';

defineOptions({ inheritAttrs: false });

defineProps<{
  mission: Mission;
  isUsed: boolean;
}>();

const actions = useMissionActions();
</script>
