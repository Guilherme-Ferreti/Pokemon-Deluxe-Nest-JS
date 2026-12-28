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
      <AppButton
        type="button"
        variant="outline"
        size="sm"
        :data-test="`incubator-${index}-card--idle__place-egg-button`"
        :loading="loading"
        :disabled="disabled"
        @click="$emit('placeEgg')"
      >
        Place egg
      </AppButton>
    </template>
  </IncubatorCard>
</template>

<script setup lang="ts">
import { IconCircleDashed, IconPokeball } from '@tabler/icons-vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import IncubatorCard from './IncubatorCard.vue';

defineProps<{
  index: number;
  loading: boolean;
  disabled: boolean;
}>();

defineEmits<{
  placeEgg: [];
}>();
</script>
