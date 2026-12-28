<template>
  <IncubatorCard
    :data-test="`incubator-${index}-card--idle`"
    :index="index"
    :badge="{ icon: IconCircleDashed, text: 'Idle' }"
  >
    <template #picture>
      <IconPokeball class="mx-auto size-12 opacity-20" />
    </template>
    This incubator is empty
    <template #footer>
      <Button
        type="button"
        variant="outline"
        size="sm"
        :data-test="`incubator-${index}-card--idle__place-egg-button`"
        :disabled="disabled"
        @click="$emit('placeEgg')"
      >
        Place egg
      </Button>
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconCircleDashed, IconPokeball } from '@tabler/icons-vue';
import { Button } from '@/shared/components/ui/button';
import IncubatorCard from './IncubatorCard.vue';

defineProps<{
  index: number;
  disabled: boolean;
}>();

defineEmits<{
  placeEgg: [];
}>();
</script>
