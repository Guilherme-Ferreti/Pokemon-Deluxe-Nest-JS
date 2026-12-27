<template>
  <AppInfoCard
    title="Pokédex Data"
    data-test="overview-card"
  >
    <AppInfoCardRow title="Regular/Shiny">
      <div class="flex gap-2">
        <Tooltip>
          <TooltipTrigger>
            <SpeciesPortrait
              v-if="species.portraits.regular"
              :url="species.portraits.regular"
              :name="species.name"
            />
          </TooltipTrigger>
          <TooltipContent>Regular</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger>
            <SpeciesPortrait
              v-if="species.portraits.shiny"
              :url="species.portraits.shiny"
              :name="species.name"
            />
          </TooltipTrigger>
          <TooltipContent>Shiny</TooltipContent>
        </Tooltip>
      </div>
    </AppInfoCardRow>
    <AppInfoCardRow
      title="Type(s)"
      data-test="overview-card__types"
    >
      <PokemonTypeBadges :types="species.types" />
    </AppInfoCardRow>
    <AppInfoCardRow
      title="Generation"
      data-test="overview-card__generation"
      :text="generationLabels[species.generation]"
    />
    <AppInfoCardRow
      v-if="species.catchRatePercentage !== null"
      title="Catch Rate"
      :text="`${species.catchRatePercentage}%`"
    />
    <AppInfoCardRow
      v-else
      title="Catch Rate"
    >
      <Tooltip>
        <TooltipTrigger class="text-sm text-muted-foreground">
          Not found in the wild
        </TooltipTrigger>
        <TooltipContent>
          Obtained only by evolving or hatching from an Egg.
        </TooltipContent>
      </Tooltip>
    </AppInfoCardRow>
    <AppInfoCardRow
      v-if="species.traits.length > 0"
      title="Traits"
      data-test="overview-card__traits"
    >
      <div class="flex flex-wrap gap-2">
        <Badge
          v-for="trait in species.traits"
          :key="trait"
          variant="outline"
          class="text-xs font-medium"
        >
          {{ speciesTraitLabels[trait] }}
        </Badge>
      </div>
    </AppInfoCardRow>
    <AppInfoCardRow
      v-else
      title="Traits"
      data-test="overview-card__traits"
    >
      <span class="text-sm text-muted-foreground">None</span>
    </AppInfoCardRow>
    <AppInfoCardRow
      v-if="!species.genderRatio"
      title="Gender Rate"
      text="Genderless"
      data-test="overview-card__gender-rate-genderless"
    />
    <AppInfoCardRow
      v-else
      title="Gender Rate"
    >
      <span class="flex items-center gap-1 text-sm text-foreground">
        <span
          v-if="species.genderRatio.male"
          class="flex items-center gap-0.5"
          data-test="overview-card__gender-rate-male"
        >
          {{ species.genderRatio.male }}%

          <PokemonGenderIcon gender="male" />
        </span>
        <span v-if="species.genderRatio.male && species.genderRatio.female"
          >/</span
        >
        <span
          v-if="species.genderRatio.female"
          class="flex items-center gap-0.5"
          data-test="overview-card__gender-rate-female"
        >
          {{ species.genderRatio.female }}%
          <PokemonGenderIcon gender="female" />
        </span>
      </span>
    </AppInfoCardRow>
  </AppInfoCard>
</template>

<script setup lang="ts">
import AppInfoCard from '@/shared/components/content/AppInfoCard.vue';
import AppInfoCardRow from '@/shared/components/content/AppInfoCardRow.vue';
import PokemonGenderIcon from '@/shared/components/game/PokemonGenderIcon.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Badge } from '@/shared/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { generationLabels, speciesTraitLabels } from '@/shared/lib/labels';
import type { SpeciesDetails } from '../../types/species';

defineProps<{
  species: SpeciesDetails;
}>();
</script>
