<template>
  <Dialog v-model:open="isOpen">
    <DialogScrollContent
      class="sm:max-w-xl"
      data-test="gym-challenge-dialog"
    >
      <GymDetailsStep
        v-if="step === 'details'"
        :gym="gym"
        @challenge="step = 'team'"
      />
      <GymTeamStep
        v-else
        v-model="pokemonIds"
        :gym="gym"
        @back="step = 'details'"
      />
    </DialogScrollContent>
  </Dialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { Dialog, DialogScrollContent } from '@/shared/components/ui/dialog';
import type { Gym } from '../../types/gym';
import GymDetailsStep from './GymDetailsStep.vue';
import GymTeamStep from './GymTeamStep.vue';

defineProps<{
  gym: Gym;
}>();

const isOpen = defineModel<boolean>('open', { required: true });

const step = ref<'details' | 'team'>('details');

const pokemonIds = ref<string[]>([]);
</script>
