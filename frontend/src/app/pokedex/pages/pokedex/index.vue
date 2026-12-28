<template>
  <AuthenticatedLayout
    page-size="small"
    :breadcrumbs="breadcrumbs"
  >
    <AppPageHeader
      title="Pokédex"
      description="Below is a list of all Pokémon in the game."
    />
    <p>
      The <InBoxIcon /> icon indicates Pokémon you have in your box.
      <br />
      The <NotInBoxIcon /> icon indicates Pokémon you do not have in your box.
    </p>
    <AppSection>
      <Card class="gap-4 p-4">
        <SpeciesSearchForm />
        <AppEmptyState
          v-if="species.hasFailed"
          title="We couldn't load the Pokédex"
          description="Please try again in a moment."
          data-test="species-table__error-state"
          :icon="IconXMark"
        >
          <Button
            type="button"
            variant="outline"
            @click="species.reload"
          >
            Try again
          </Button>
        </AppEmptyState>
        <AppSkeletonGroup
          v-else-if="!species.list"
          class="flex flex-col gap-3"
          label="Loading the Pokédex"
        >
          <Skeleton
            v-for="index in 10"
            :key="index"
            class="h-9"
          />
        </AppSkeletonGroup>
        <SpeciesTable
          v-else-if="species.list.data.length > 0"
          class="transition-opacity"
          :class="{ 'opacity-60': species.isLoading }"
          :aria-busy="species.isLoading"
          :species-list="species.list.data"
        />
        <AppEmptyState
          v-else
          title="No Pokémon found"
          description="Change your search or filters to find some."
          data-test="species-table__empty-state"
          :icon="IconXMark"
        />
      </Card>
      <AppPagination
        v-if="species.list?.data.length && !species.hasFailed"
        scroll-to-top
        :list="species.list"
      />
    </AppSection>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconXMark } from '@tabler/icons-vue';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppSection from '@/shared/components/content/AppSection.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import InBoxIcon from '@/shared/components/game/InBoxIcon.vue';
import NotInBoxIcon from '@/shared/components/game/NotInBoxIcon.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import AppPagination from '@/shared/components/list/AppPagination.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { useSpeciesList } from '../../composables/useSpeciesList';
import SpeciesSearchForm from './SpeciesSearchForm.vue';
import SpeciesTable from './SpeciesTable.vue';

const species = useSpeciesList();

const breadcrumbs = [
  { name: 'Pokédex', to: { name: 'pokedex' } },
  { name: 'List' },
];
</script>
