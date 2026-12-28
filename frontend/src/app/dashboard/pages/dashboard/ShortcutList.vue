<template>
  <section
    class="flex flex-col gap-2"
    data-test="shortcut-list"
  >
    <h2 class="text-base font-semibold">Shortcuts</h2>
    <ul class="flex flex-wrap gap-2">
      <li
        v-for="shortcut in shortcuts"
        :key="shortcut.title"
      >
        <Button
          variant="outline"
          as-child
        >
          <RouterLink :to="shortcut.to">
            <component :is="shortcut.icon" />
            {{ shortcut.title }}
          </RouterLink>
        </Button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import {
  IconArchive,
  IconArrowsExchange,
  IconBuildingStore,
  IconPokeball,
  IconTargetArrow,
  IconTrees,
} from '@tabler/icons-vue';
import { RouterLink } from 'vue-router';
import { Button } from '@/shared/components/ui/button';

const shortcuts = [
  { title: 'Explore', to: { name: 'explore' }, icon: IconTrees },
  { title: 'Party', to: { name: 'party' }, icon: IconPokeball },
  { title: 'Box', to: { name: 'box' }, icon: IconArchive },
  { title: 'Shop', to: { name: 'shop' }, icon: IconBuildingStore },
  { title: 'Missions', to: { name: 'missions' }, icon: IconTargetArrow },
  { title: 'Trading', to: { name: 'trading' }, icon: IconArrowsExchange },
];
</script>
