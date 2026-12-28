<template>
  <Card class="py-0">
    <ul
      class="divide-y"
      data-test="shop-items-list"
    >
      <slot />
    </ul>
  </Card>
</template>

<script setup lang="ts">
import { Card } from '@/shared/components/ui/card';
</script>
