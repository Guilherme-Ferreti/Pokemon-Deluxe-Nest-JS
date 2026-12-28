<template>
  <Card
    class="flex-row flex-wrap items-center justify-between gap-3 px-4 py-3"
    role="status"
    data-test="battle-in-progress-notice"
  >
    <p class="text-sm">
      <span class="font-semibold">You're in a battle.</span>
      <span class="text-muted-foreground">{{ ` ${description}` }}</span>
    </p>
    <Button as-child>
      <RouterLink
        data-test="battle-in-progress-notice__battle-link"
        :to="{ name: 'battle' }"
      >
        Return to battle
      </RouterLink>
    </Button>
  </Card>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';

defineProps<{
  description: string;
}>();
</script>
