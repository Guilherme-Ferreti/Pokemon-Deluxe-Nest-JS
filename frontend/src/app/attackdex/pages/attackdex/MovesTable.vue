<template>
  <Table
    class="table-content-centered table-empty-cell-placeholder"
    data-test="moves-table"
  >
    <TableHeader>
      <TableRow>
        <AppTableHeadSortable
          class="w-55"
          title="Move"
          column="name"
          is-text
          :current="filters"
          @sort="sort"
        />
        <TableHead>Type</TableHead>
        <AppTableHeadSortable
          title="Power"
          column="power"
          :current="filters"
          @sort="sort"
        />
        <AppTableHeadSortable
          title="Accuracy"
          column="accuracy"
          :current="filters"
          @sort="sort"
        />
        <TableHead>Ailment</TableHead>
        <AppTableHeadSortable
          title="Ailment chance"
          column="ailmentChance"
          :current="filters"
          @sort="sort"
        />
        <AppTableHeadSortable
          title="Flinch chance"
          column="flinchChance"
          :current="filters"
          @sort="sort"
        />
      </TableRow>
    </TableHeader>
    <TableBody>
      <MoveTableRow
        v-for="(move, index) in moves"
        :key="move.id"
        :move="move"
        :test-id="`moves-table__row-${index + 1}`"
      />
    </TableBody>
  </Table>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import MoveTableRow from '@/shared/components/game/MoveTableRow.vue';
import AppTableHeadSortable from '@/shared/components/list/AppTableHeadSortable.vue';
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { toQuery } from '@/shared/lib/query';
import { toggleSort } from '@/shared/lib/sort';
import type { Move } from '@/shared/types/move';
import { useAttackdexFilters } from '../../composables/useAttackdexFilters';
import {
  defaultAttackdexSort,
  type AttackdexSort,
} from '../../types/attackdex-filters';

defineProps<{
  moves: Move[];
}>();

const router = useRouter();
const filters = useAttackdexFilters();

function sort(column: AttackdexSort['sort']) {
  const sorted = toggleSort(filters.value, column, defaultAttackdexSort);

  void router.push({ query: toQuery({ ...filters.value, ...sorted }) });
}
</script>
