<template>
  <Card
    class="animate-in delay-500 duration-450 fill-mode-both fade-in slide-in-from-bottom-4 motion-reduce:animate-none"
    data-test="battle-result-card"
  >
    <CardHeader>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <CardTitle
          class="text-xl font-bold sm:text-2xl"
          data-test="battle-result-card__title"
        >
          {{ heading.title }}
        </CardTitle>
        <Badge
          v-if="heading.badge"
          variant="outline"
          class="border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
          data-test="battle-result-card__badge-indicator"
        >
          {{ heading.badge }}
        </Badge>
      </div>
      <CardDescription v-if="heading.description">
        {{ heading.description }}
      </CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <BattleRewards :battle="battle" />
      <section
        v-if="battle.experienceGains.length > 0"
        class="flex flex-col gap-2"
        :aria-labelledby="experienceTitleId"
      >
        <h3
          :id="experienceTitleId"
          class="text-sm font-semibold"
        >
          {{ experienceTitle }}
        </h3>
        <ul
          class="flex flex-col gap-2"
          data-test="battle-result-card__xp-gains-list"
        >
          <ExperienceGainItem
            v-for="(gain, index) in battle.experienceGains"
            :key="index"
            :gain="gain"
            :is-saved="isExperienceSaved"
          />
        </ul>
        <p
          v-if="isExperienceSaved"
          class="text-xs text-muted-foreground"
        >
          Tower XP is paid when the run ends.
        </p>
      </section>
      <p
        v-else
        class="rounded-lg bg-muted p-3 text-sm text-muted-foreground"
        data-test="battle-result-card__no-experience-empty-state"
      >
        No XP this time: {{ noExperienceReason }}
      </p>
    </CardContent>
    <CardFooter class="flex-wrap justify-end gap-2">
      <BattleResultActions :battle="battle" />
    </CardFooter>
  </Card>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';
import ExperienceGainItem from '@/shared/components/game/ExperienceGainItem.vue';
import { Badge } from '@/shared/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { resultHeading, type EndedStatus } from '../../lib/result-heading';
import type { Battle } from '../../types/battle';
import BattleResultActions from './BattleResultActions.vue';
import BattleRewards from './BattleRewards.vue';

const props = defineProps<{
  battle: Battle;
  status: EndedStatus;
}>();

const experienceTitleId = useId();

const heading = computed(() => resultHeading(props.battle, props.status));

const isExperienceSaved = computed(() => {
  const { towerRun } = props.battle;

  return !!towerRun && !towerRun.hasBattleEndedRun;
});

const experienceTitle = computed(() => {
  if (isExperienceSaved.value) return 'XP saved for the end of the run';

  return props.battle.towerRun ? 'XP from this run, paid now' : 'XP gained';
});

const noExperienceReason = computed(() => {
  const { trainer, opponent } = props.battle;

  return trainer
    ? `none of ${trainer.shortName}'s Pokémon were knocked out.`
    : `the wild ${opponent.name} wasn't knocked out or caught.`;
});
</script>
