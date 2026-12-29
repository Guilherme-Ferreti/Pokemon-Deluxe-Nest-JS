<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Players"
      :description="description"
    >
      <PlayerSearchForm />
    </AppPageHeader>
    <AppSection>
      <AppErrorState
        v-if="players.hasFailed"
        title="We couldn't load the players"
        data-test="player-list__error-state"
        :icon="IconUserSearch"
        @retry="players.reload"
      />
      <AppSkeletonGroup
        v-else-if="!players.list"
        class="flex flex-col gap-2"
        label="Loading the players"
      >
        <Skeleton
          v-for="index in 10"
          :key="index"
          class="h-15"
        />
      </AppSkeletonGroup>
      <template v-else-if="players.list.data.length > 0">
        <PlayerList
          class="transition-opacity"
          :class="{ 'opacity-60': players.isLoading }"
          :aria-busy="players.isLoading"
          :players="players.list.data"
        />
        <AppPagination
          scroll-to-top
          :list="players.list"
        />
      </template>
      <AppEmptyState
        v-else
        description="Check the spelling, or search for part of the name."
        data-test="player-list__empty-state"
        :icon="IconUserSearch"
        :title="
          filters.search
            ? `No players named &quot;${filters.search}&quot;`
            : 'No players found'
        "
      />
    </AppSection>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconUserSearch } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSection from '@/shared/components/content/AppSection.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AppPagination from '@/shared/components/list/AppPagination.vue';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { usePlayersFilters } from '../../composables/usePlayersFilters';
import { usePlayersList } from '../../composables/usePlayersList';
import PlayerList from './PlayerList.vue';
import PlayerSearchForm from './PlayerSearchForm.vue';

const filters = usePlayersFilters();
const players = usePlayersList();

const breadcrumbs = [{ name: 'Players' }];

const description = computed(() => {
  if (!filters.value.search || !players.list) {
    return 'Find other players by username. Newest players first.';
  }

  const { total } = players.list;

  return `${total} ${total === 1 ? 'player' : 'players'} found`;
});
</script>
