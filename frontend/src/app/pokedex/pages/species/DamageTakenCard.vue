<template>
  <AppInfoCard
    title="Damage Taken"
    data-test="damage-taken-card"
    :description="`The effectiveness of each type on ${species.name}`"
  >
    <template
      v-for="(row, index) in rows"
      :key="row.multiplier"
    >
      <div class="flex justify-between gap-6">
        <AppInfoCardSectionTitle :title="row.multiplier" />
        <div
          v-if="row.types.length > 0"
          class="flex w-full flex-wrap justify-end gap-2"
        >
          <PokemonTypeBadges
            v-for="type in row.types"
            :key="type"
            :types="[type]"
          />
        </div>
        <span
          v-else
          class="text-sm text-muted-foreground"
        >
          None
        </span>
      </div>
      <Separator v-if="index < rows.length - 1" />
    </template>
  </AppInfoCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppInfoCard from '@/shared/components/content/AppInfoCard.vue';
import AppInfoCardSectionTitle from '@/shared/components/content/AppInfoCardSectionTitle.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import { Separator } from '@/shared/components/ui/separator';
import type { PokemonType } from '@/shared/lib/labels';
import type { SpeciesDetails } from '../../types/species';

const props = defineProps<{
  species: SpeciesDetails;
}>();

const MULTIPLIERS = [4, 2, 1, 0.5, 0.25, 0];

const rows = computed(() =>
  MULTIPLIERS.map((multiplier) => ({
    multiplier: `x${multiplier}`,
    types: getTypesForMultiplier(multiplier),
  })),
);

function getTypesForMultiplier(multiplier: number) {
  const types = Object.keys(props.species.damageTaken) as PokemonType[];

  return types
    .filter((type) => props.species.damageTaken[type] === multiplier)
    .sort();
}
</script>
