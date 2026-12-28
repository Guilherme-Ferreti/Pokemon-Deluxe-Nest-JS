<template>
  <Card
    class="h-full min-h-68 justify-between gap-4 p-4 transition-shadow hover:shadow-md"
  >
    <div class="flex items-center justify-between gap-2">
      <p class="text-xs font-bold text-muted-foreground">#{{ index }}</p>
      <Badge variant="secondary">
        <component :is="badge.icon" />
        <span>{{ badge.text }}</span>
      </Badge>
    </div>
    <slot name="picture" />
    <p class="text-center text-sm text-muted-foreground">
      <slot />
    </p>
    <slot name="footer" />
  </Card>
</template>

<script setup lang="ts">
import type { Icon } from '@tabler/icons-vue';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';

defineProps<{
  index: number;
  badge: { icon: Icon; text: string };
}>();
</script>
