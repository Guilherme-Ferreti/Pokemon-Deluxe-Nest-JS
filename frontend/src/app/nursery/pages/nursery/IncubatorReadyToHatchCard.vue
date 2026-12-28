<template>
  <IncubatorCard
    :data-test="`incubator-${index}-card--ready-to-hatch`"
    :index="index"
    :badge="{ icon: IconCheck, text: 'Ready to hatch' }"
  >
    <template #picture>
      <PokemonEggSprite class="mx-auto" />
    </template>
    It's ready to hatch!
    <template #footer>
      <Button
        type="button"
        variant="outline"
        size="sm"
        :data-test="`incubator-${index}-card--ready-to-hatch__hatch-button`"
        :disabled="disabled"
        @click="$emit('hatch')"
      >
        Hatch
      </Button>
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconCheck } from '@tabler/icons-vue';
import PokemonEggSprite from '@/shared/components/game/PokemonEggSprite.vue';
import { Button } from '@/shared/components/ui/button';
import IncubatorCard from './IncubatorCard.vue';

defineProps<{
  index: number;
  disabled: boolean;
}>();

defineEmits<{
  hatch: [];
}>();
</script>
