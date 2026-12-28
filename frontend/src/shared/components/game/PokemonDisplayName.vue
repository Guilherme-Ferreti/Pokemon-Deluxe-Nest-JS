<template>
  <span>
    {{ leadingWords
    }}<span class="whitespace-nowrap"
      >{{ lastWord }}
      <PokemonGenderIcon
        v-if="gender !== 'genderless'"
        :gender="gender"
      />
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import PokemonGenderIcon from '@/shared/components/game/PokemonGenderIcon.vue';
import type { PokemonGender } from '@/shared/lib/labels';

const props = defineProps<{
  name: string;
  gender: PokemonGender;
}>();

const leadingWords = computed(() =>
  props.name.slice(0, props.name.lastIndexOf(' ') + 1),
);

const lastWord = computed(() =>
  props.name.slice(props.name.lastIndexOf(' ') + 1),
);
</script>
