<template>
  <div class="flex shrink-0">
    <HoverCard
      :open="isHoverCardOpen"
      :open-delay="200"
      :close-delay="150"
      @update:open="(open) => (isHoverCardOpen = open && !layout.isPhone)"
    >
      <HoverCardTrigger as-child>
        <button
          type="button"
          class="flex size-10 cursor-pointer items-center justify-center rounded-lg transition-shadow duration-150 outline-none hover:ring-2 hover:ring-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=open]:ring-2 data-[state=open]:ring-muted-foreground motion-reduce:transition-none"
          :aria-haspopup="layout.isPhone ? 'dialog' : undefined"
          :aria-expanded="layout.isPhone ? isSheetOpen : isHoverCardOpen"
          data-test="pokemon-details-button"
          :aria-label="`${pokemon.name}'s types, boost and moves`"
          @click="openDetails"
        >
          <SpeciesPortrait
            class="size-9"
            :class="{
              'opacity-50 grayscale in-data-disabled:opacity-100':
                pokemon.isFainted,
            }"
            :url="pokemon.portrait"
            :name="pokemon.name"
          />
        </button>
      </HoverCardTrigger>
      <PokemonDetailsHoverCard :pokemon="pokemon" />
    </HoverCard>
    <PokemonDetailsSheet
      v-model:open="isSheetOpen"
      :pokemon="pokemon"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { HoverCard, HoverCardTrigger } from '@/shared/components/ui/hover-card';
import { useBattleLayout } from '../../composables/useBattleLayout';
import type { BattlePokemon } from '../../types/battle';
import PokemonDetailsHoverCard from './PokemonDetailsHoverCard.vue';
import PokemonDetailsSheet from './PokemonDetailsSheet.vue';

defineProps<{
  pokemon: BattlePokemon;
}>();

const layout = useBattleLayout();

const isHoverCardOpen = ref(false);

const isSheetOpen = ref(false);

watch(
  () => layout.isPhone,
  (isPhone) => {
    if (isPhone) {
      isHoverCardOpen.value = false;
    } else {
      isSheetOpen.value = false;
    }
  },
);

function openDetails(): void {
  if (layout.isPhone) {
    isSheetOpen.value = true;
  } else {
    isHoverCardOpen.value = true;
  }
}
</script>
