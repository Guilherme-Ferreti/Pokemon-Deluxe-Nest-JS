<template>
  <AppButton
    type="button"
    :loading="challenge.challengedId === trainerId"
    :disabled="challenge.isBlocked"
    @click="challenge.start(trainerId)"
  >
    Battle
  </AppButton>
</template>

<script setup lang="ts">
import AppButton from '@/shared/components/form/AppButton.vue';
import { useTrainerChallenge } from '../../composables/useTrainers';

defineProps<{
  trainerId: string;
}>();

const challenge = useTrainerChallenge();
</script>
