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
      <AppButton
        type="button"
        variant="outline"
        size="sm"
        :data-test="`incubator-${index}-card--ready-to-hatch__hatch-button`"
        :loading="loading"
        :disabled="disabled"
        @click="$emit('hatch')"
      >
        Hatch
      </AppButton>
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconCheck } from '@tabler/icons-vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import PokemonEggSprite from '@/shared/components/game/PokemonEggSprite.vue';
import IncubatorCard from './IncubatorCard.vue';

defineProps<{
  index: number;
  loading: boolean;
  disabled: boolean;
}>();

defineEmits<{
  hatch: [];
}>();
</script>
