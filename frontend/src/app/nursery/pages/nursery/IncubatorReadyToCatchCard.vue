<template>
  <IncubatorCard
    :data-test="`incubator-${index}-card--ready-to-catch`"
    :index="index"
    :badge="{ icon: IconConfetti, text: 'Ready to catch' }"
  >
    <template #picture>
      <SpeciesSprite
        class="mx-auto"
        :url="pokemon.frontSprite"
        :name="pokemon.name"
      />
    </template>
    <PokemonDisplayName
      :name="pokemon.name"
      :gender="pokemon.gender"
    />
    has hatched!
    <template #footer>
      <Button
        type="button"
        variant="outline"
        size="sm"
        :data-test="`incubator-${index}-card--ready-to-catch__catch-button`"
        @click="$emit('catchPokemon')"
      >
        Catch
      </Button>
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconConfetti } from '@tabler/icons-vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Button } from '@/shared/components/ui/button';
import type { HatchedPokemon } from '../../types/nursery';
import IncubatorCard from './IncubatorCard.vue';

defineProps<{
  index: number;
  pokemon: HatchedPokemon;
}>();

defineEmits<{
  catchPokemon: [];
}>();
</script>
