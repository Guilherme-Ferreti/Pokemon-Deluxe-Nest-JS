<template>
  <nav
    class="navigation-links__wrapper"
    aria-label="Pagination"
  >
    <Tooltip v-if="species.previousSpecies">
      <TooltipTrigger as-child>
        <Button
          variant="outline"
          as-child
          class="navigation-links__button"
          data-test="navigation-links__previous-link"
        >
          <RouterLink
            :aria-label="`Previous species page: ${species.previousSpecies.name}`"
            :to="{
              name: 'pokedex-species',
              params: { slug: species.previousSpecies.slug },
            }"
          >
            <IconChevronLeft />
            <div class="navigation-links__text-wrapper text-right">
              <span class="navigation-links__pokedex-number">
                #{{
                  formatPokedexNumber(species.previousSpecies.pokedexNumber)
                }}
              </span>
              <span class="navigation-links__species-name">
                {{ species.previousSpecies.name }}
              </span>
            </div>
            <SpeciesPortrait
              :name="species.previousSpecies.name"
              :url="species.previousSpecies.portrait"
            />
          </RouterLink>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{{ species.previousSpecies.name }}</TooltipContent>
    </Tooltip>
    <Separator
      v-if="species.previousSpecies && species.nextSpecies"
      orientation="vertical"
      class="navigation-links__separator"
    />
    <Tooltip v-if="species.nextSpecies">
      <TooltipTrigger as-child>
        <Button
          variant="outline"
          as-child
          class="navigation-links__button"
          data-test="navigation-links__next-link"
        >
          <RouterLink
            :aria-label="`Next species page: ${species.nextSpecies.name}`"
            :to="{
              name: 'pokedex-species',
              params: { slug: species.nextSpecies.slug },
            }"
          >
            <SpeciesPortrait
              :name="species.nextSpecies.name"
              :url="species.nextSpecies.portrait"
            />
            <div class="navigation-links__text-wrapper">
              <span class="navigation-links__pokedex-number">
                #{{ formatPokedexNumber(species.nextSpecies.pokedexNumber) }}
              </span>
              <span class="navigation-links__species-name">
                {{ species.nextSpecies.name }}
              </span>
            </div>
            <IconChevronRight />
          </RouterLink>
        </Button>
      </TooltipTrigger>
      <TooltipContent>{{ species.nextSpecies.name }}</TooltipContent>
    </Tooltip>
  </nav>
</template>

<script setup lang="ts">
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Button } from '@/shared/components/ui/button';
import { Separator } from '@/shared/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { formatPokedexNumber } from '@/shared/lib/utils';
import type { SpeciesDetails } from '../../types/species';

defineProps<{
  species: SpeciesDetails;
}>();
</script>

<style scoped>
@reference '@/css/app.css';

.navigation-links__wrapper {
  @apply flex h-13.5 items-center gap-4;
}

.navigation-links__button {
  @apply h-auto p-2;
}

.navigation-links__text-wrapper {
  @apply hidden flex-col gap-1 @sm:flex;
}

.navigation-links__pokedex-number {
  @apply text-[9px] font-black tracking-widest text-slate-400;
}

.navigation-links__species-name {
  @apply w-[10ch] truncate text-xs font-bold;
}
</style>
