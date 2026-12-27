<template>
  <AppInfoCard
    title="Base Moves"
    data-test="base-moves-card"
    :description="`The moves ${species.name} knows when caught`"
  >
    <Table class="table-content-centered table-empty-cell-placeholder">
      <TableHeader>
        <TableRow>
          <AppTableHeadSortable
            v-for="column in columns"
            :key="column.name"
            :class="{ 'w-55': column.name === 'name' }"
            :title="column.title"
            :column="column.name"
            :is-text="column.isText"
            :current="moves.current"
            @sort="moves.toggle"
          />
        </TableRow>
      </TableHeader>
      <TableBody>
        <MoveTableRow
          v-for="(move, index) in moves.sortedItems"
          :key="move.id"
          :move="move"
          :test-id="`base-moves-card__row-${index + 1}`"
        />
      </TableBody>
    </Table>
  </AppInfoCard>
</template>

<script setup lang="ts">
import AppInfoCard from '@/shared/components/content/AppInfoCard.vue';
import MoveTableRow from '@/shared/components/game/MoveTableRow.vue';
import AppTableHeadSortable from '@/shared/components/list/AppTableHeadSortable.vue';
import {
  Table,
  TableBody,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { useSortable } from '@/shared/composables/useSortable';
import type { Move } from '@/shared/types/move';
import type { SpeciesDetails } from '../../types/species';

const props = defineProps<{
  species: SpeciesDetails;
}>();

const columns: {
  name: Extract<keyof Move, string>;
  title: string;
  isText?: boolean;
}[] = [
  { name: 'name', title: 'Move', isText: true },
  { name: 'type', title: 'Type', isText: true },
  { name: 'power', title: 'Power' },
  { name: 'accuracy', title: 'Accuracy' },
  { name: 'ailment', title: 'Ailment', isText: true },
  { name: 'ailmentChance', title: 'Ailment chance' },
  { name: 'flinchChance', title: 'Flinch chance' },
];

const moves = useSortable(() => props.species.baseMoves, 'name');
</script>
