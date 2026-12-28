<template>
  <AuthenticatedLayout :breadcrumbs="breadcrumbs">
    <AppEmptyState
      v-if="area.isNotFound"
      title="Area not found"
      description="There's no such area to explore."
      data-test="explore-area__not-found-state"
      :icon="IconTrees"
    >
      <Button
        as-child
        variant="outline"
      >
        <RouterLink :to="{ name: 'explore' }">Back to the areas</RouterLink>
      </Button>
    </AppEmptyState>
    <AppErrorState
      v-else-if="area.hasFailed"
      title="We couldn't load this area"
      data-test="explore-area__error-state"
      :icon="IconTrees"
      @retry="area.reload"
    />
    <template v-else-if="area.data && areaName">
      <div class="flex flex-col gap-1.5">
        <AppPageHeader :title="areaName">
          <AreaSpeciesDialog :area="area.data.slug" />
        </AppPageHeader>
        <PokemonTypeBadges :types="area.data.types" />
      </div>
      <BattleInProgressEmptyState v-if="area.data.isBattleOngoing" />
      <EncounterCard
        v-else-if="area.data.encounter"
        :encounter="area.data.encounter"
      >
        <AppButton
          type="button"
          size="lg"
          data-test="encounter-card__battle-button"
          :loading="area.running === 'battle'"
          :disabled="!!area.running"
          @click="area.battle"
        >
          Battle
        </AppButton>
        <AppButton
          type="button"
          variant="outline"
          size="lg"
          data-test="encounter-card__keep-exploring-button"
          :loading="area.running === 'explore'"
          :disabled="!!area.running"
          @click="area.explore"
        >
          Keep exploring
        </AppButton>
      </EncounterCard>
      <Card
        v-else
        class="py-0"
      >
        <AppEmptyState
          title="Nothing here yet"
          data-test="explore-area__empty-state"
          :description="`Explore the ${areaName} to find a wild Pokémon.`"
          :icon="IconSearch"
        >
          <AppButton
            type="button"
            size="lg"
            data-test="explore-area__explore-button"
            :loading="!!area.running"
            @click="area.explore"
          >
            Explore
          </AppButton>
        </AppEmptyState>
      </Card>
    </template>
    <AppSkeletonGroup
      v-else
      class="flex flex-col gap-8"
      label="Loading the area"
    >
      <Skeleton class="h-16 w-56 rounded-xl" />
      <Skeleton class="mx-auto h-88 w-full max-w-md rounded-xl" />
    </AppSkeletonGroup>
  </AuthenticatedLayout>
</template>

<script setup lang="ts">
import { IconSearch, IconTrees } from '@tabler/icons-vue';
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppErrorState from '@/shared/components/content/AppErrorState.vue';
import AppSkeletonGroup from '@/shared/components/content/AppSkeletonGroup.vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import AppPageHeader from '@/shared/components/layout/AppPageHeader.vue';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';
import AuthenticatedLayout from '@/shared/layouts/AuthenticatedLayout.vue';
import { areaLabels } from '@/shared/lib/labels';
import { setPageTitle } from '@/shared/lib/page-title';
import { useArea } from '../../composables/useArea';
import AreaSpeciesDialog from './AreaSpeciesDialog.vue';
import BattleInProgressEmptyState from './BattleInProgressEmptyState.vue';
import EncounterCard from './EncounterCard.vue';

const area = useArea();

const areaName = computed(() => area.data && areaLabels[area.data.slug]);

const breadcrumbs = computed(() => [
  { name: 'Explore', to: { name: 'explore' } },
  { name: area.isNotFound ? 'Not found' : (areaName.value ?? 'Area') },
]);

watch(areaName, (name) => setPageTitle(name));
</script>
