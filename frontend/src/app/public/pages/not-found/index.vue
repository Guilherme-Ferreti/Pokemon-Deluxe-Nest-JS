<template>
  <main class="flex min-h-screen">
    <AppEmptyState
      title="Page not found"
      description="This page doesn't exist or has moved."
      data-test="not-found"
      :icon="IconMapOff"
    >
      <Button
        as-child
        :class="{ invisible: session.isLoading }"
      >
        <RouterLink
          v-if="session.user"
          data-test="not-found__dashboard-link"
          :to="{ name: 'dashboard' }"
        >
          Go to dashboard
        </RouterLink>
        <RouterLink
          v-else
          data-test="not-found__home-link"
          :to="{ name: 'home' }"
        >
          Go to home page
        </RouterLink>
      </Button>
    </AppEmptyState>
  </main>
</template>

<script setup lang="ts">
import { IconMapOff } from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import { useSession } from '@/app/auth/composables/useSession';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import { Button } from '@/shared/components/ui/button';

const session = useSession();
</script>
