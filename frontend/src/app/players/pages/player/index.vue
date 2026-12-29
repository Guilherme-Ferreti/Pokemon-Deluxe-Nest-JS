<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppEmptyState
      v-if="player.isNotFound"
      title="Player not found"
      description="There's no such player."
      data-test="player__not-found-state"
      :icon="IconUserSearch"
    >
      <Button
        as-child
        variant="outline"
      >
        <RouterLink :to="{ name: 'players' }">Back to the players</RouterLink>
      </Button>
    </AppEmptyState>
    <AppErrorState
      v-else-if="player.hasFailed"
      title="We couldn't load this player"
      data-test="player__error-state"
      :icon="IconUserSearch"
      @retry="player.reload"
    />
    <div
      v-else-if="player.data"
      class="flex flex-col gap-6 transition-opacity"
      :class="{ 'opacity-60': player.isLoading }"
      :aria-busy="player.isLoading"
    >
      <PlayerHeaderCard :player="player.data" />
      <PlayerStatGrid :player="player.data" />
      <PlayerBadgesCard :regions="player.data.regions" />
      <PlayerListingGrid :listings="player.data.listings" />
    </div>
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-6"
      label="Loading the player"
    >
      <Skeleton class="h-26 rounded-xl" />
      <div class="grid gap-4 sm:grid-cols-3">
        <Skeleton
          v-for="index in 3"
          :key="index"
          class="h-28 rounded-xl"
        />
      </div>
      <Skeleton class="h-64 rounded-xl" />
      <Skeleton class="h-72 rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconUserSearch } from '@tabler/icons-vue';
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { setPageTitle } from '@/shared/lib/page-title';
import { usePlayer } from '../../composables/usePlayer';
import PlayerBadgesCard from './PlayerBadgesCard.vue';
import PlayerHeaderCard from './PlayerHeaderCard.vue';
import PlayerListingGrid from './PlayerListingGrid.vue';
import PlayerStatGrid from './PlayerStatGrid.vue';

const player = usePlayer();

const breadcrumbs = computed(() => [
  { name: 'Players', to: { name: 'players' } },
  {
    name: player.isNotFound
      ? 'Not found'
      : (player.data?.username ?? 'Profile'),
  },
]);

watch(
  () => player.data,
  (data) => setPageTitle(data?.username),
);
</script>
