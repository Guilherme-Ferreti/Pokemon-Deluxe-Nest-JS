<template>
  <IncubatorCard
    :data-test="`incubator-${index}-card--incubating`"
    :index="index"
    :badge="{ icon: IconClock, text: 'Incubating' }"
  >
    <template #picture>
      <PokemonEggSprite class="mx-auto" />
    </template>
    What could be inside?
    <template #footer>
      <AppCountdown
        :data-test="`incubator-${index}-card--incubating__countdown`"
        :start-date="new Date(startedAt)"
        :end-date="new Date(readyToHatchAt)"
        @complete="polling.resume"
      />
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconClock } from '@tabler/icons-vue';
import { useIntervalFn } from '@vueuse/core';
import AppCountdown from '@/shared/components/content/AppCountdown.vue';
import PokemonEggSprite from '@/shared/components/game/PokemonEggSprite.vue';
import IncubatorCard from './IncubatorCard.vue';

defineProps<{
  index: number;
  startedAt: string;
  readyToHatchAt: string;
}>();

const emit = defineEmits<{
  eggDue: [];
}>();

// The browser clock may be ahead of the server's, so this repeats until the
// server reports the egg as ready, which replaces this card.
const polling = useIntervalFn(() => emit('eggDue'), 3000, {
  immediate: false,
  immediateCallback: true,
});
</script>
