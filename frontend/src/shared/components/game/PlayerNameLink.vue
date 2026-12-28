<template>
  <RouterLink
    class="font-semibold text-foreground hover:underline"
    :to="{ name: 'player', params: { playerId: id } }"
  >
    {{ name }}
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{
  id: string;
  name: string;
}>();
</script>
