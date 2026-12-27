<template>
  <IconQuestionMark
    v-if="gender === 'genderless'"
    aria-hidden="true"
    class="app-pokemon-gender-icon text-foreground"
  />
  <IconGenderMale
    v-else-if="gender === 'male'"
    aria-hidden="true"
    class="app-pokemon-gender-icon text-[#4DA3FF]"
  />
  <IconGenderFemale
    v-else-if="gender === 'female'"
    aria-hidden="true"
    class="app-pokemon-gender-icon text-[#FF4D6D]"
  />
  <span class="sr-only">{{ pokemonGenderLabels[gender] }}</span>
</template>

<script setup lang="ts">
import {
  IconGenderFemale,
  IconGenderMale,
  IconQuestionMark,
} from '@tabler/icons-vue';
import { pokemonGenderLabels, type PokemonGender } from '@/shared/lib/labels';

defineProps<{
  gender: PokemonGender;
}>();
</script>

<style scoped>
@reference '@/css/app.css';

.app-pokemon-gender-icon {
  @apply inline-block size-[1em] min-h-4 min-w-4 align-[-0.15em];
}
</style>
