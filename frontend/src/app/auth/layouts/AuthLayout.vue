<template>
  <div class="grid min-h-screen bg-card lg:grid-cols-2">
    <div class="flex flex-col gap-4 p-6 md:p-10">
      <div class="flex justify-center gap-2 md:justify-start">
        <RouterLink
          class="flex items-center gap-2 font-medium"
          :to="{ name: 'home' }"
        >
          <AppLogo class="w-35" />
        </RouterLink>
      </div>
      <main class="flex flex-1 items-center justify-center">
        <div class="w-full max-w-xs">
          <slot />
        </div>
      </main>
    </div>
    <div class="relative hidden overflow-hidden lg:block">
      <div
        class="absolute inset-0 grid grid-cols-7 place-items-center bg-muted p-6"
        data-test="auth-layout__sprites"
      >
        <img
          v-for="sprite in sprites"
          :key="sprite"
          alt=""
          loading="lazy"
          :src="sprite"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import AppLogo from '@/shared/components/layout/AppLogo.vue';
import { useLayoutSprites } from '../composables/useLayoutSprites';

const sprites = useLayoutSprites();
</script>
