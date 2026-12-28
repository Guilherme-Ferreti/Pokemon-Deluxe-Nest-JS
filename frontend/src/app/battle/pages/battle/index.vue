<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppErrorState
      v-if="battle.hasFailed && !battle.isNotFound"
      title="We couldn't load your battle"
      data-test="battle__error-state"
      :icon="IconSwords"
      @retry="battle.reload"
    />
    <BattleBoard
      v-else-if="battle.data"
      :key="battle.data.id"
      :battle="battle.data"
    />
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-4"
      label="Loading your battle"
    >
      <Skeleton class="h-14 w-72 rounded-xl" />
      <Skeleton class="h-80 rounded-xl" />
      <Skeleton class="h-56 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconSwords } from '@tabler/icons-vue';
import { watch } from 'vue';
import { useRouter } from 'vue-router';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useBattle } from '../../composables/useBattle';
import BattleBoard from './BattleBoard.vue';

const router = useRouter();

const battle = useBattle();

const breadcrumbs = [{ name: 'Battle', to: { name: 'battle' } }];

watch(
  () => battle.isNotFound,
  (isNotFound) => {
    if (isNotFound) void router.replace({ name: 'dashboard' });
  },
);
</script>
