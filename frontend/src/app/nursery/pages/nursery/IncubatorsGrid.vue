<template>
  <div>
    <ul
      class="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
      data-test="incubators-grid"
    >
      <li
        v-for="incubator in nursery.incubators"
        :key="incubator.index"
      >
        <IncubatorNotPurchasedCard
          v-if="incubator.status === 'not-purchased'"
          :index="incubator.index"
          :price="nursery.nextIncubatorPrice"
          :loading="actingIncubator === incubator.index"
          :disabled="actingIncubator !== undefined"
          @purchase="$emit('purchase', incubator.index)"
        />
        <IncubatorIdleCard
          v-else-if="incubator.status === 'idle'"
          :index="incubator.index"
          :loading="actingIncubator === incubator.index"
          :disabled="actingIncubator !== undefined"
          @place-egg="$emit('placeEgg', incubator.index)"
        />
        <IncubatorIncubatingCard
          v-else-if="incubator.status === 'incubating'"
          :index="incubator.index"
          :started-at="incubator.startedAt"
          :ready-to-hatch-at="incubator.readyToHatchAt"
          @egg-due="$emit('eggDue')"
        />
        <IncubatorReadyToHatchCard
          v-else-if="incubator.status === 'ready-to-hatch'"
          :index="incubator.index"
          :loading="actingIncubator === incubator.index"
          :disabled="actingIncubator !== undefined"
          @hatch="$emit('hatch', incubator.index)"
        />
        <IncubatorReadyToCatchCard
          v-else-if="incubator.status === 'ready-to-catch'"
          :index="incubator.index"
          :pokemon="incubator.pokemon"
          @catch-pokemon="openCatchDialog(incubator)"
        />
      </li>
    </ul>
    <CatchPokemonDialog
      v-if="incubatorToCatch"
      v-model:open="isCatchDialogOpen"
      :incubator="incubatorToCatch"
      :pokeballs="nursery.pokeballs"
      @caught="$emit('caught')"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { IncubatorWith, Nursery } from '../../types/nursery';
import CatchPokemonDialog from './CatchPokemonDialog.vue';
import IncubatorIdleCard from './IncubatorIdleCard.vue';
import IncubatorIncubatingCard from './IncubatorIncubatingCard.vue';
import IncubatorNotPurchasedCard from './IncubatorNotPurchasedCard.vue';
import IncubatorReadyToCatchCard from './IncubatorReadyToCatchCard.vue';
import IncubatorReadyToHatchCard from './IncubatorReadyToHatchCard.vue';

defineProps<{
  nursery: Nursery;
  actingIncubator?: number;
}>();

defineEmits<{
  purchase: [index: number];
  placeEgg: [index: number];
  hatch: [index: number];
  caught: [];
  eggDue: [];
}>();

const isCatchDialogOpen = ref(false);
const incubatorToCatch = ref<IncubatorWith<'ready-to-catch'>>();

function openCatchDialog(incubator: IncubatorWith<'ready-to-catch'>) {
  incubatorToCatch.value = incubator;
  isCatchDialogOpen.value = true;
}
</script>
