<template>
  <section
    v-if="rewards.length > 0"
    class="flex flex-col gap-2"
    data-test="battle-rewards"
    :aria-labelledby="titleId"
  >
    <h3
      :id="titleId"
      class="text-sm font-semibold"
    >
      Your rewards
    </h3>
    <ul class="flex flex-col gap-2">
      <li
        v-for="reward in rewards"
        :key="reward.key"
        class="flex items-center gap-3 rounded-lg border px-3 py-2.5"
        :data-test="`battle-rewards__${reward.key}-item`"
      >
        <component
          :is="reward.icon"
          class="size-6 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span class="flex flex-col gap-0.5">
          <strong class="text-lg tabular-nums">{{ reward.title }}</strong>
          <span
            v-if="reward.note"
            class="text-xs text-muted-foreground"
          >
            {{ reward.note }}
          </span>
        </span>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import {
  IconAward,
  IconBuildingCastle,
  IconCoins,
  IconCrown,
  type Icon,
} from '@tabler/icons-vue';
import { computed, useId } from 'vue';
import { regionLabels } from '@/shared/lib/labels';
import { countOf, formatMoney } from '@/shared/lib/utils';
import type { Battle } from '../../types/battle';

type Reward = { key: string; icon: Icon; title: string; note?: string };

const props = defineProps<{
  battle: Battle;
}>();

const titleId = useId();

const badgeReward = computed<Reward | undefined>(() => {
  const { gym } = props.battle;

  if (!gym?.badge) return undefined;

  const { name, isNew, earnedCount, totalCount } = gym.badge;

  return {
    key: 'badge',
    icon: IconAward,
    title: name,
    note: isNew
      ? `${regionLabels[gym.region]} badges ${earnedCount} / ${totalCount}. The badge only comes the first time.`
      : 'You already have it: the badge only comes the first time.',
  };
});

const moneyReward = computed<Reward | undefined>(() => {
  const { payout, trainer, type } = props.battle;

  if (!payout || !trainer) return undefined;

  const { amount, fullAmount } = payout;
  const gymNote = type === 'gym' ? 'Gyms pay on every win.' : undefined;

  return {
    key: 'money',
    icon: IconCoins,
    title: `+ ${formatMoney(amount)}`,
    note:
      amount < fullAmount
        ? `Reduced from ${formatMoney(fullAmount)}: your team outlevels ${trainer.shortName}.`
        : gymNote,
  };
});

const championReward = computed<Reward | undefined>(() => {
  const { eliteFourRun } = props.battle;

  if (!eliteFourRun?.championPrize) return undefined;

  return {
    key: 'champion-prize',
    icon: IconCrown,
    title: `+ ${formatMoney(eliteFourRun.championPrize)}`,
    note: 'Champion prize, paid for your first win only.',
  };
});

const battlePointsReward = computed<Reward | undefined>(() => {
  const { towerRun, status } = props.battle;

  if (!towerRun || status !== 'won') return undefined;

  const { floorBattlePoints, floorsClimbed, battlePointsEarned } = towerRun;

  return {
    key: 'battle-points',
    icon: IconBuildingCastle,
    title: `+ ${countOf(floorBattlePoints, 'Battle Point')}`,
    note: `This run: ${countOf(floorsClimbed, 'floor')}, ${countOf(battlePointsEarned, 'Battle Point')}.`,
  };
});

const rewards = computed(() =>
  [
    badgeReward.value,
    moneyReward.value,
    championReward.value,
    battlePointsReward.value,
  ].filter((reward) => reward !== undefined),
);
</script>
