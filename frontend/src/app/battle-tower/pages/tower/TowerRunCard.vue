<template>
  <Card data-test="tower-run-card">
    <CardContent class="flex flex-col gap-4">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-1">
          <span class="text-xs text-muted-foreground">
            {{ run.isInBattle ? 'Current floor' : 'Next floor' }}
          </span>
          <strong
            class="text-5xl font-bold tabular-nums"
            data-test="tower-run-card__floor-indicator"
          >
            {{ formatNumber(run.floor) }}
          </strong>
        </div>
        <div class="flex max-w-md min-w-0 flex-[1_1_16rem] flex-col gap-1.5">
          <span class="text-sm">
            <template v-if="goal === topFloor">
              Top floor: {{ formatNumber(goal) }}
            </template>
            <template v-else>
              Checkpoint at floor {{ formatNumber(goal) }}: full heal
            </template>
          </span>
          <Progress
            aria-label="Progress to the next checkpoint"
            :model-value="progress"
          />
          <span class="text-xs text-muted-foreground tabular-nums">
            Opponents: {{ run.opponentTeamSize }} Pokémon at Lv
            {{ run.opponentLevel }}
            <template v-if="run.opponentBoost > 0">
              +{{ run.opponentBoost }}
            </template>
          </span>
          <span class="text-xs text-muted-foreground tabular-nums">
            This run: {{ countOf(run.floorsClimbed, 'floor') }},
            {{ countOf(run.battlePointsEarned, 'Battle Point') }}. Points and XP
            are paid when it ends.
          </span>
        </div>
      </div>
      <div class="flex flex-wrap items-baseline justify-between gap-2">
        <strong class="text-sm">Your team, in sending-out order</strong>
        <span class="text-xs text-muted-foreground">
          {{
            run.isInBattle
              ? 'Finish your Tower battle to change the order.'
              : 'The first Pokémon with HP left leads the next floor.'
          }}
        </span>
      </div>
      <ol
        class="grid grid-cols-1 gap-2 @2xl/main-content:grid-cols-2"
        aria-label="Your Tower team in sending-out order"
      >
        <TowerTeamSlot
          v-for="(member, index) in run.team"
          :key="member.pokemonId"
          :pokemon="member"
          :position="index + 1"
          :is-last="index === run.team.length - 1"
          :is-lead="index === leadIndex"
          :is-fainted="member.currentHp === 0"
          :can-move="!run.isInBattle && !actions.run.running"
          @move-earlier="order.move(index, index - 1)"
          @move-later="order.move(index, index + 1)"
          @drag-start="order.draggedIndex = index"
          @drag-end="order.draggedIndex = undefined"
          @drop="order.dropOn(index)"
        >
          <span class="flex items-center gap-2">
            <HpProgress
              :percentage="(member.currentHp / member.maxHp) * 100"
              :label="`${member.name} HP`"
            />
            <span
              class="text-right text-xs whitespace-nowrap text-muted-foreground tabular-nums sm:min-w-18"
            >
              {{
                member.currentHp === 0
                  ? 'Fainted'
                  : `${member.currentHp} / ${member.maxHp}`
              }}
            </span>
          </span>
        </TowerTeamSlot>
      </ol>
      <p class="text-xs text-muted-foreground">
        This is your team as it was when the run started: levels, boosts and
        moves gained elsewhere count from your next run.
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <AppButton
          type="button"
          size="lg"
          data-test="tower-run-card__next-battle-button"
          :loading="actions.run.running === 'climb'"
          :disabled="isBattleOngoing || !!actions.run.running"
          @click="actions.climb"
        >
          Next battle
        </AppButton>
        <TowerQuitDialog :run="run" />
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import HpProgress from '@/shared/components/game/HpProgress.vue';
import { Card, CardContent } from '@/shared/components/ui/card';
import { Progress } from '@/shared/components/ui/progress';
import { countOf, formatNumber } from '@/shared/lib/utils';
import { useTeamOrder } from '../../composables/useTeamOrder';
import { useTowerActions } from '../../composables/useTower';
import type { TowerActiveRun } from '../../types/tower';
import TowerQuitDialog from './TowerQuitDialog.vue';
import TowerTeamSlot from './TowerTeamSlot.vue';

const props = defineProps<{
  run: TowerActiveRun;
  topFloor: number;
  isBattleOngoing: boolean;
}>();

const actions = useTowerActions();

const order = useTeamOrder(() => props.run.team, actions.reorderTeam);

const leadIndex = computed(() =>
  props.run.team.findIndex(({ currentHp }) => currentHp > 0),
);

const goal = computed(() => Math.min(props.run.nextCheckpoint, props.topFloor));

const progress = computed(() => {
  const { floorsClimbed, previousCheckpoint } = props.run;

  return (
    ((floorsClimbed - previousCheckpoint) / (goal.value - previousCheckpoint)) *
    100
  );
});
</script>
