<template>
  <Card data-test="tower-lobby-card">
    <CardHeader class="flex flex-wrap items-start justify-between gap-2">
      <div class="flex flex-col gap-1">
        <CardTitle>Your team</CardTitle>
        <CardDescription>
          Pick {{ teamSize }} Pokémon from your party or Box, in sending-out
          order. The run uses them as they are when it starts.
        </CardDescription>
      </div>
      <Button
        type="button"
        variant="outline"
        data-test="tower-lobby-card__choose-team-button"
        :disabled="!!actions.run.running"
        @click="isPickerOpen = true"
      >
        Choose your team
      </Button>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <ol
        class="grid grid-cols-1 gap-2 @2xl/main-content:grid-cols-2"
        aria-label="Your team in sending-out order"
      >
        <TowerTeamSlot
          v-for="(pokemon, index) in team"
          :key="pokemon.id"
          :pokemon="pokemon"
          :position="index + 1"
          :is-last="index === team.length - 1"
          :is-lead="index === 0"
          :can-move="!actions.run.running"
          @move-earlier="order.move(index, index - 1)"
          @move-later="order.move(index, index + 1)"
          @drag-start="order.draggedIndex = index"
          @drag-end="order.draggedIndex = undefined"
          @drop="order.dropOn(index)"
        />
        <li
          v-for="emptySlot in teamSize - team.length"
          :key="`empty-${emptySlot}`"
          class="flex min-h-16 items-center justify-center rounded-lg border border-dashed bg-muted/30 p-2 text-sm text-muted-foreground"
        >
          Empty slot
        </li>
      </ol>
      <div class="flex flex-wrap items-center gap-3">
        <AppButton
          type="button"
          size="lg"
          data-test="tower-lobby-card__start-run-button"
          :loading="actions.run.running === 'start'"
          :disabled="team.length !== teamSize"
          @click="actions.start(team.map(({ id }) => id))"
        >
          Start run
        </AppButton>
        <span class="text-sm text-muted-foreground">
          No healing between floors, except at checkpoints (floors 10, 25, 45,
          70, 100…).
        </span>
      </div>
    </CardContent>
    <TowerTeamPickerDialog
      v-model:open="isPickerOpen"
      v-model:team="team"
      :team-size="teamSize"
      :box-picker-size="boxPickerSize"
    />
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { useTeamOrder } from '../../composables/useTeamOrder';
import { useTowerActions } from '../../composables/useTower';
import type { TowerPokemon } from '../../types/tower';
import TowerTeamPickerDialog from './TowerTeamPickerDialog.vue';
import TowerTeamSlot from './TowerTeamSlot.vue';

defineProps<{
  teamSize: number;
  boxPickerSize: number;
}>();

const actions = useTowerActions();

const team = ref<TowerPokemon[]>([]);
const isPickerOpen = ref(false);

const order = useTeamOrder(
  () => team.value,
  (reordered) => (team.value = reordered),
);
</script>
