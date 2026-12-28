<template>
  <div class="flex items-center gap-3">
    <TrainerAvatar
      v-if="battle.trainer"
      :name="battle.trainer.name"
    />
    <AppPageHeader
      :title="title"
      :description="`${description} · Turn ${battle.turn}`"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import TrainerAvatar from '@/shared/components/game/TrainerAvatar.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { setPageTitle } from '@/shared/lib/page-title';
import type { Battle } from '../../types/battle';

const props = defineProps<{
  battle: Battle;
}>();

const title = computed(() => props.battle.trainer?.name ?? 'Wild battle');

const description = computed(() =>
  props.battle.trainer
    ? 'Trainer battle'
    : `A wild ${props.battle.opponent.name} appeared`,
);

watch(title, (newTitle) => setPageTitle(newTitle), { immediate: true });
</script>
