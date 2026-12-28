<template>
  <Dialog v-model:open="isOpen">
    <DialogContent data-test="catch-pokemon-dialog">
      <DialogHeader>
        <DialogTitle>
          Catch
          <PokemonDisplayName
            :name="incubator.pokemon.name"
            :gender="incubator.pokemon.gender"
          />
        </DialogTitle>
        <DialogDescription>
          Select the Poké Ball you want to throw at the hatched Pokémon (100%
          catch rate), then click Catch to catch it.
        </DialogDescription>
      </DialogHeader>
      <CatchPokemonForm
        :incubator="incubator"
        :pokeballs="pokeballs"
        @caught="handleCaught"
      />
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import type { IncubatorWith, OwnedPokeball } from '../../types/nursery';
import CatchPokemonForm from './CatchPokemonForm.vue';

defineProps<{
  incubator: IncubatorWith<'ready-to-catch'>;
  pokeballs: OwnedPokeball[];
}>();

const emit = defineEmits<{
  caught: [];
}>();

const isOpen = defineModel<boolean>('open', { required: true });

function handleCaught() {
  isOpen.value = false;
  emit('caught');
}
</script>
