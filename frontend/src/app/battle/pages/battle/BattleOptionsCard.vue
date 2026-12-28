<template>
  <Card data-test="battle-options-card">
    <CardHeader>
      <CardTitle>More options</CardTitle>
    </CardHeader>
    <CardContent class="flex flex-wrap gap-2">
      <BattleThrowBallDialog
        v-if="battle.type === 'wild'"
        :battle="battle"
      />
      <BattleRunDialog :battle="battle" />
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import type { Battle } from '../../types/battle';
import BattleRunDialog from './BattleRunDialog.vue';
import BattleThrowBallDialog from './BattleThrowBallDialog.vue';

defineProps<{
  battle: Battle;
}>();
</script>
