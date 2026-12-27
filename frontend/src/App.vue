<template>
  <RouterView />
  <TheToaster />
</template>

<script setup lang="ts">
import { RouterView } from 'vue-router';
import TheToaster from '@/shared/components/layout/TheToaster.vue';
</script>
