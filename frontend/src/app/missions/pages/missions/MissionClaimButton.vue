<template>
  <AppButton
    v-bind="$attrs"
    type="button"
    :loading="actions.busyId === mission.id"
    :disabled="!!actions.busyId"
    @click="claim"
  >
    Claim
  </AppButton>
  <AlertDialog v-model:open="isOverflowDialogOpen">
    <AlertDialogContent data-test="mission-overflow-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>Some of this reward won't fit</AlertDialogTitle>
        <AlertDialogDescription>
          You can hold up to {{ formatNumber(maxStack) }} of each item.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <ul class="flex flex-col gap-1.5 rounded-lg border p-3 text-sm">
        <li
          v-for="item in mission.overflowingItems"
          :key="item"
          class="flex justify-between gap-4"
        >
          <span>{{ item }}</span>
          <span class="text-muted-foreground">won't fit</span>
        </li>
      </ul>
      <p class="text-sm">
        Claim anyway and lose what doesn't fit, or use some items first.
      </p>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="!!actions.busyId">
          Not now
        </AlertDialogCancel>
        <AppButton
          type="button"
          data-test="mission-overflow-dialog__claim-anyway-button"
          :loading="actions.busyId === mission.id"
          @click="claimAnyway"
        >
          Claim anyway
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { formatNumber } from '@/shared/lib/utils';
import { useMissionActions } from '../../composables/useMissions';
import type { Mission } from '../../types/missions';

defineOptions({ inheritAttrs: false });

const props = defineProps<{
  mission: Mission;
  maxStack: number;
}>();

const actions = useMissionActions();

const isOverflowDialogOpen = ref(false);

async function claim() {
  if (props.mission.overflowingItems.length > 0) {
    isOverflowDialogOpen.value = true;
  } else {
    await actions.claim(props.mission);
  }
}

async function claimAnyway() {
  await actions.claim(props.mission, true);

  isOverflowDialogOpen.value = false;
}
</script>
