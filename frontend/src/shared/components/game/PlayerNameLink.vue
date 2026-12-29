<template>
  <RouterLink
    class="font-semibold text-foreground hover:underline"
    :to="{ name: 'player', params: { username } }"
  >
    {{ username }}
  </RouterLink>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';

defineProps<{
  username: string;
}>();
</script>
