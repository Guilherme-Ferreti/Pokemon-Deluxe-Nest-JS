<template>
  <AppButton
    type="button"
    size="lg"
    data-test="encounter-actions__battle-button"
    :loading="running === 'battle'"
    :disabled="!!running"
    @click="$emit('battle')"
  >
    Battle
  </AppButton>
  <AppButton
    type="button"
    variant="outline"
    size="lg"
    data-test="encounter-actions__keep-exploring-button"
    :loading="running === 'explore'"
    :disabled="!!running"
    @click="$emit('explore')"
  >
    Keep exploring
  </AppButton>
</template>

<script setup lang="ts">
import AppButton from '@/shared/components/form/AppButton.vue';

defineProps<{
  running: 'explore' | 'battle' | undefined;
}>();

defineEmits<{
  battle: [];
  explore: [];
}>();
</script>
