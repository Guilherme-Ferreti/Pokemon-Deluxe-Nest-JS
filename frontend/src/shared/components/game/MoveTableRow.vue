<template>
  <TableRow>
    <TableCell :data-test="`${testId}-name`">
      <MoveNameLabel
        :name="move.name"
        :is-z-move="move.isZMove"
        :is-dynamax-move="move.isDynamaxMove"
      />
    </TableCell>
    <TableCell :data-test="`${testId}-type`">
      <PokemonTypeBadges :types="[move.type]" />
    </TableCell>
    <TableCell :data-test="`${testId}-power`">
      {{ move.power }}
    </TableCell>
    <TableCell :data-test="`${testId}-accuracy`">
      {{ move.accuracy }}%
    </TableCell>
    <TableCell :data-test="`${testId}-ailment`">
      {{ move.ailment ? ailmentLabels[move.ailment] : '' }}
    </TableCell>
    <TableCell :data-test="`${testId}-ailment-chance`">
      {{ move.ailmentChance ? `${move.ailmentChance}%` : '' }}
    </TableCell>
    <TableCell :data-test="`${testId}-flinch-chance`">
      {{ move.flinchChance ? `${move.flinchChance}%` : '' }}
    </TableCell>
  </TableRow>
</template>

<script setup lang="ts">
import MoveNameLabel from '@/shared/components/game/MoveNameLabel.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import { TableCell, TableRow } from '@/shared/components/ui/table';
import { ailmentLabels } from '@/shared/lib/labels';
import type { Move } from '@/shared/types/move';

defineProps<{
  move: Move;
  testId: string;
}>();
</script>
