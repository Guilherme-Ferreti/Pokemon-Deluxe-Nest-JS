<template>
  <AppInfoCard
    title="Evolutions"
    data-test="evolution-chain-card"
  >
    <template
      v-for="(section, index) in sections"
      :key="section.title"
    >
      <AppInfoCardSectionTitle :title="section.title" />
      <ul
        v-if="section.evolutions.length > 0"
        class="list-inside text-sm"
      >
        <li
          v-for="evolution in section.evolutions"
          :key="evolution.species.name"
          class="mb-2 grid grid-cols-[auto_1fr]"
        >
          <SpeciesPortrait
            class="mr-2 inline-block"
            :url="evolution.species.portrait"
            :name="evolution.species.name"
          />
          <span class="self-center">
            <AppNavLink
              class="font-medium underline"
              :data-test="`evolution-chain-card__evolution-${index + 1}-species-link`"
              :to="{
                name: 'pokedex-species',
                params: { slug: evolution.species.slug },
              }"
              :title="evolution.species.name"
            />&nbsp;
            <EvolutionRequirementText
              :min-level="evolution.minLevel"
              :evolution-item="evolution.evolutionItem"
              :gender="evolution.gender"
              :item-test-id="`evolution-chain-card__evolution-${index + 1}-item`"
            />
          </span>
        </li>
      </ul>
      <p
        v-else
        class="text-sm text-muted-foreground"
      >
        {{ section.emptyMessage }}
      </p>
      <Separator v-if="index < sections.length - 1" />
    </template>
  </AppInfoCard>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppInfoCard from '@/shared/components/content/AppInfoCard.vue';
import AppInfoCardSectionTitle from '@/shared/components/content/AppInfoCardSectionTitle.vue';
import EvolutionRequirementText from '@/shared/components/game/EvolutionRequirementText.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import AppNavLink from '@/shared/components/layout/AppNavLink.vue';
import { Separator } from '@/shared/components/ui/separator';
import type { SpeciesDetails } from '../../types/species';

const props = defineProps<{
  species: SpeciesDetails;
}>();

const sections = computed(() => [
  {
    title: 'Evolves from',
    evolutions: props.species.evolutionChain.previous,
    emptyMessage: 'This Pokémon does not have previous evolutions',
  },
  {
    title: 'Evolves into',
    evolutions: props.species.evolutionChain.into,
    emptyMessage: 'This Pokémon does not evolve',
  },
]);
</script>
