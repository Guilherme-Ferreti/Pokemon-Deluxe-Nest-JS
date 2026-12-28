<template>
  <Card data-test="pokemon-moves-card">
    <CardHeader class="flex flex-wrap items-start justify-between gap-2">
      <div class="flex flex-col gap-1">
        <CardTitle>Active moves</CardTitle>
        <CardDescription
          v-if="pokemon.isOnTradeHold"
          data-test="pokemon-moves-card__trade-hold-message"
        >
          On trade hold: its moves can't change until the trade is over.
        </CardDescription>
        <CardDescription v-else>
          The order is the order of the move buttons in battle.
        </CardDescription>
      </div>
      <PokemonTeachTmDialog :pokemon="pokemon" />
    </CardHeader>
    <CardContent
      class="flex flex-col gap-4"
      :class="pokemon.isOnTradeHold && 'opacity-60'"
      :inert="pokemon.isOnTradeHold"
    >
      <ol
        class="flex flex-col gap-1.5"
        data-test="pokemon-moves-card__slot-list"
      >
        <PokemonMoveSlot
          v-for="slot in activeMoves.slots"
          :key="slot.number"
          :move-slot="slot"
          :is-first="slot.move?.id === activeMoves.activeMoveIds[0]"
          :is-last="slot.move?.id === activeMoves.activeMoveIds.at(-1)"
          @swap="openSwapDialog(slot)"
          @move-up="moveBy(slot, -1)"
          @move-down="moveBy(slot, 1)"
          @drag-start="draggedMove = slot.move"
          @drag-end="draggedMove = undefined"
          @drop="dropOnSlot(slot)"
        />
      </ol>
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <h3 class="text-sm font-semibold">
          Known moves
          <span class="font-normal text-muted-foreground tabular-nums">
            · {{ activeMoves.knownMoves.length }}
          </span>
        </h3>
        <span class="hidden text-xs text-muted-foreground sm:inline">
          Drag one onto a slot to use it
        </span>
      </div>
      <PokemonMoveFilters
        v-if="activeMoves.knownMoves.length > 0"
        v-model:sort="filters.sort"
        v-model:type="filters.type"
        test-id-block="pokemon-moves-card"
        :type-options="filters.typeOptions"
      />
      <ul
        class="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-1.5"
        data-test="pokemon-moves-card__known-move-list"
      >
        <PokemonKnownMoveTile
          v-for="move in filters.visibleMoves"
          :key="move.id"
          :move="move"
          @drag-start="draggedMove = move"
          @drag-end="draggedMove = undefined"
        />
      </ul>
    </CardContent>
    <PokemonSwapMoveDialog
      v-model:open="isSwapDialogOpen"
      :slot-number="slotToSwap"
      :known-moves="activeMoves.knownMoves"
      @pick="pickMove"
    />
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  useActiveMoves,
  type ActiveMoveSlot,
} from '../../composables/useActiveMoves';
import { useMoveFilters } from '../../composables/useMoveFilters';
import type { KnownMove, PokemonDetails } from '../../types/pokemon-details';
import PokemonKnownMoveTile from './PokemonKnownMoveTile.vue';
import PokemonMoveFilters from './PokemonMoveFilters.vue';
import PokemonMoveSlot from './PokemonMoveSlot.vue';
import PokemonSwapMoveDialog from './PokemonSwapMoveDialog.vue';
import PokemonTeachTmDialog from './PokemonTeachTmDialog.vue';

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const activeMoves = useActiveMoves(() => props.pokemon);
const filters = useMoveFilters(() => activeMoves.knownMoves);

const isSwapDialogOpen = ref(false);
const slotToSwap = ref(1);
const draggedMove = ref<KnownMove>();

function openSwapDialog(slot: ActiveMoveSlot) {
  slotToSwap.value = slot.number;
  isSwapDialogOpen.value = true;
}

function pickMove(moveId: string) {
  isSwapDialogOpen.value = false;
  activeMoves.setActiveMove(moveId, slotToSwap.value);
}

function moveBy({ move }: ActiveMoveSlot, places: number) {
  if (!move) return;

  const index = activeMoves.activeMoveIds.indexOf(move.id);

  activeMoves.reorderActiveMove(move.id, index + places);
}

function dropOnSlot(slot: ActiveMoveSlot) {
  const dropped = draggedMove.value;

  draggedMove.value = undefined;

  if (!dropped || dropped.id === slot.move?.id) return;

  if (dropped.slot !== null && slot.move) {
    const index = activeMoves.activeMoveIds.indexOf(slot.move.id);

    activeMoves.reorderActiveMove(dropped.id, index);
  } else {
    activeMoves.setActiveMove(dropped.id, slot.number);
  }
}
</script>
