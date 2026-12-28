<template>
  <div
    class="grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-3"
    data-test="gym-badge-case"
  >
    <GymBadgeTile
      v-for="gym in gyms"
      :key="gym.id"
      :gym="gym"
      @click="openGym(gym)"
    />
  </div>
  <GymChallengeDialog
    v-if="selectedGym"
    :key="selectedGym.id"
    v-model:open="isDialogOpen"
    :gym="selectedGym"
  />
</template>

<script setup lang="ts">
import { ref, shallowRef } from 'vue';
import type { Gym } from '../../types/gym';
import GymBadgeTile from './GymBadgeTile.vue';
import GymChallengeDialog from './GymChallengeDialog.vue';

defineProps<{
  gyms: Gym[];
}>();

const selectedGym = shallowRef<Gym>();

const isDialogOpen = ref(false);

function openGym(gym: Gym) {
  selectedGym.value = gym;
  isDialogOpen.value = true;
}
</script>
