<template>
  <DialogHeader>
    <DialogTitle>Choose up to {{ gym.team.length }} Pokémon</DialogTitle>
    <DialogDescription>
      <template v-if="actions.party.length < gym.team.length">
        You have {{ actions.party.length }} Pokémon; {{ gym.name }} brings
        {{ gym.team.length }}. You can still challenge with fewer. Pick them in
        the order they'll be sent out.
      </template>
      <template v-else>
        Pick in the order they'll be sent out. {{ gym.name }} brings
        {{ gym.team.length }}, so you can bring up to {{ gym.team.length }}.
      </template>
    </DialogDescription>
  </DialogHeader>
  <GymTeamPicker
    v-model="pokemonIds"
    :party="actions.party"
    :max-size="gym.team.length"
  />
  <DialogFooter class="items-center sm:justify-between">
    <span
      class="text-sm text-muted-foreground tabular-nums"
      data-test="gym-challenge-dialog__chosen-count-indicator"
    >
      {{ pokemonIds.length }} / {{ gym.team.length }} chosen
    </span>
    <div class="flex flex-wrap justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        @click="$emit('back')"
      >
        Back
      </Button>
      <AppButton
        type="button"
        data-test="gym-challenge-dialog__challenge-button"
        :loading="actions.isChallenging"
        :disabled="pokemonIds.length === 0 || actions.isBattleOngoing"
        @click="challengeOrConfirm"
      >
        Challenge
      </AppButton>
    </div>
  </DialogFooter>
  <GymFewerPokemonDialog
    v-model:open="isFewerPokemonDialogOpen"
    :gym="gym"
    :chosen-count="pokemonIds.length"
    :loading="actions.isChallenging"
    @confirm="challenge"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Button } from '@/shared/components/ui/button';
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { useGymActions } from '../../composables/useGyms';
import type { Gym } from '../../types/gym';
import GymFewerPokemonDialog from './GymFewerPokemonDialog.vue';
import GymTeamPicker from './GymTeamPicker.vue';

const props = defineProps<{
  gym: Gym;
}>();

defineEmits<{
  back: [];
}>();

const pokemonIds = defineModel<string[]>({ required: true });

const actions = useGymActions();

const isFewerPokemonDialogOpen = ref(false);

function challengeOrConfirm() {
  if (pokemonIds.value.length < props.gym.team.length) {
    isFewerPokemonDialogOpen.value = true;
  } else {
    void challenge();
  }
}

async function challenge() {
  await actions.challenge(props.gym.id, pokemonIds.value);

  isFewerPokemonDialogOpen.value = false;
}
</script>
