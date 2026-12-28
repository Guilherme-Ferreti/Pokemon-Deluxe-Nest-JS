<template>
  <Card data-test="moves-card">
    <CardHeader>
      <CardTitle>Choose a move</CardTitle>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <RadioGroup
        v-model="moveSlot"
        class="grid grid-cols-1 gap-2 @md:grid-cols-2"
        aria-label="Choose a move"
        :disabled="!!actions.running"
      >
        <AppChoiceCard
          v-for="move in moves"
          :key="move.id"
          :data-test="`moves-card__move-${move.slot}-radio`"
          :value="String(move.slot)"
        >
          <span class="flex min-w-0 flex-1 flex-col items-start gap-2">
            <MoveNameLabel
              class="text-sm font-semibold"
              :name="move.name"
              :is-z-move="move.isZMove"
              :is-dynamax-move="move.isDynamaxMove"
            />
            <PokemonTypeBadges :types="[move.type]" />
          </span>
        </AppChoiceCard>
      </RadioGroup>
      <AppButton
        type="button"
        class="self-end"
        data-test="moves-card__attack-button"
        :loading="actions.running === 'turn'"
        :disabled="!!actions.running"
        @click="actions.attack(Number(moveSlot))"
      >
        Attack
      </AppButton>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import MoveNameLabel from '@/shared/components/game/MoveNameLabel.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { useBattleActions } from '../../composables/useBattle';
import type { BattleMove } from '../../types/battle';

defineProps<{
  moves: BattleMove[];
}>();

const actions = useBattleActions();

const moveSlot = ref('1');
</script>
