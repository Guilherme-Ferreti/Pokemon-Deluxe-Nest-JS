<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppPageHeader
      title="Attackdex"
      description="Below is a list of all moves in the game."
    />
    <p>
      Moves marked with a <span class="font-extrabold">Z</span> are Z-Moves.
      <br />
      Moves marked with a <span class="font-extrabold">D</span> are Dynamax
      Moves.
    </p>
    <AppSection>
      <Card class="gap-4 p-4">
        <MovesSearchForm />
        <AppEmptyState
          v-if="moves.hasFailed"
          title="We couldn't load the Attackdex"
          description="Please try again in a moment."
          data-test="moves-table__error-state"
          :icon="IconXMark"
        >
          <Button
            type="button"
            variant="outline"
            @click="moves.reload"
          >
            Try again
          </Button>
        </AppEmptyState>
        <AppSkeletonGroup
          v-else-if="!moves.list"
          class="flex flex-col gap-3"
          label="Loading the Attackdex"
        >
          <Skeleton
            v-for="index in 10"
            :key="index"
            class="h-9"
          />
        </AppSkeletonGroup>
        <MovesTable
          v-else-if="moves.list.data.length > 0"
          class="transition-opacity"
          :class="{ 'opacity-60': moves.isLoading }"
          :aria-busy="moves.isLoading"
          :moves="moves.list.data"
        />
        <AppEmptyState
          v-else
          title="No moves found"
          description="Change your search or filters to find some."
          data-test="moves-table__empty-state"
          :icon="IconXMark"
        />
      </Card>
      <AppPagination
        v-if="moves.list?.data.length && !moves.hasFailed"
        scroll-to-top
        :list="moves.list"
      />
    </AppSection>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconXMark } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppSection from '@/shared/components/content/AppSection.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AppPagination from '@/shared/components/list/AppPagination.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useMovesList } from '../../composables/useMovesList';
import MovesSearchForm from './MovesSearchForm.vue';
import MovesTable from './MovesTable.vue';

const moves = useMovesList();

const breadcrumbs = [
  { name: 'Attackdex', to: { name: 'attackdex' } },
  { name: 'List' },
];
</script>
