<template>
  <span>
    {{ name }}
    <template v-if="isZMove || isDynamaxMove">
      <sup
        class="font-extrabold"
        aria-hidden="true"
      >
        {{ isZMove ? 'Z' : 'D' }}
      </sup>
      <span class="sr-only">
        {{ isZMove ? '(Z Move)' : '(Dynamax Move)' }}
      </span>
    </template>
  </span>
</template>

<script setup lang="ts">
defineProps<{
  name: string;
  isZMove: boolean;
  isDynamaxMove: boolean;
}>();
</script>
