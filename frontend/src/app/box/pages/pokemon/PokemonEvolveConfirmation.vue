<template>
  <div
    class="flex flex-col gap-4"
    data-test="pokemon-evolve-confirmation"
  >
    <DialogHeader>
      <DialogTitle>
        Evolve {{ pokemon.name }} into {{ option.name }}?
      </DialogTitle>
      <DialogDescription>This can't be undone.</DialogDescription>
    </DialogHeader>
    <div class="flex items-center justify-center gap-4">
      <SpeciesPortrait
        class="size-11"
        :url="pokemon.portrait"
        :name="pokemon.name"
      />
      <IconArrowNarrowRight class="text-muted-foreground" />
      <SpeciesPortrait
        class="size-11"
        :url="option.portrait"
        :name="option.name"
      />
    </div>
    <DialogFooter>
      <Button
        type="button"
        variant="outline"
        data-test="pokemon-evolve-confirmation__back-button"
        @click="$emit('back')"
      >
        Back
      </Button>
      <AppButton
        type="button"
        data-test="pokemon-evolve-confirmation__evolve-button"
        :loading="loading"
        @click="$emit('evolve')"
      >
        Evolve
      </AppButton>
    </DialogFooter>
  </div>
</template>

<script setup lang="ts">
import { IconArrowNarrowRight } from '@tabler/icons-vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Button } from '@/shared/components/ui/button';
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import type {
  EvolutionOption,
  PokemonDetails,
} from '../../types/pokemon-details';

defineProps<{
  pokemon: PokemonDetails;
  option: EvolutionOption;
  loading: boolean;
}>();

defineEmits<{
  back: [];
  evolve: [];
}>();
</script>
