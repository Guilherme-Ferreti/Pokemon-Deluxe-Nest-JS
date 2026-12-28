<template>
  <Card class="py-0">
    <AppEmptyState
      title="You're in a battle"
      description="Finish your battle before exploring again."
      data-test="battle-in-progress-empty-state"
      :icon="IconSwords"
    >
      <Button
        as-child
        size="lg"
      >
        <RouterLink :to="{ name: 'battle' }">Return to battle</RouterLink>
      </Button>
    </AppEmptyState>
  </Card>
</template>

<script setup lang="ts">
import { IconSwords } from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
</script>
