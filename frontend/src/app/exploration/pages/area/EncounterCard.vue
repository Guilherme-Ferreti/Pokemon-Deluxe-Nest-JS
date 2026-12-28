<template>
  <Card
    class="mx-auto w-full max-w-md items-center gap-4 px-6 text-center"
    :class="{
      'border-amber-400 ring-1 ring-amber-400 dark:border-amber-500 dark:ring-amber-500':
        rarityLabel !== null,
    }"
    data-test="encounter-card"
  >
    <SpeciesSprite
      class="size-40"
      :url="encounter.sprite"
      :name="encounter.name"
    />
    <div class="flex flex-col items-center gap-1.5">
      <div
        v-if="isRare"
        class="flex flex-wrap justify-center gap-1"
      >
        <Badge
          v-if="encounter.isShiny"
          variant="outline"
          class="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
        >
          <IconStarFilled />
          Shiny
        </Badge>
        <Badge
          v-if="rarityLabel"
          variant="outline"
          class="border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
        >
          {{ rarityLabel }}
        </Badge>
      </div>
      <h2
        class="text-xl font-bold"
        data-test="encounter-card__title"
      >
        A wild {{ encounter.name }} appeared!
      </h2>
      <div class="flex flex-wrap items-center justify-center gap-1.5">
        <PokemonGenderIcon
          v-if="encounter.gender !== 'genderless'"
          :gender="encounter.gender"
        />
        <Badge
          variant="outline"
          class="tabular-nums"
        >
          Lv {{ encounter.level }}
        </Badge>
        <PokemonTypeBadges :types="encounter.types" />
      </div>
      <p
        v-if="rarityLabel"
        class="text-sm text-muted-foreground"
      >
        {{ rarityLabel }} Pokémon are much harder to catch. Weaken it and put it
        to sleep first.
      </p>
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <slot />
    </div>
  </Card>
</template>

<script setup lang="ts">
import { IconStarFilled } from '@tabler/icons-vue';
import { computed } from 'vue';
import PokemonGenderIcon from '@/shared/components/game/PokemonGenderIcon.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { speciesTraitLabels } from '@/shared/lib/labels';
import type { WildEncounter } from '../../types/exploration';

const props = defineProps<{
  encounter: WildEncounter;
}>();

const rarityLabel = computed(() => {
  const { rareTrait } = props.encounter;

  return rareTrait && speciesTraitLabels[rareTrait];
});

const isRare = computed(
  () => props.encounter.isShiny || rarityLabel.value !== null,
);
</script>
