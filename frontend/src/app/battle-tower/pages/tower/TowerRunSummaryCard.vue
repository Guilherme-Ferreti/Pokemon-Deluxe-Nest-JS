<template>
  <Card data-test="tower-run-summary-card">
    <CardHeader class="flex flex-col gap-1">
      <Badge
        v-if="run.isNewBest"
        variant="outline"
        class="border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
        data-test="tower-run-summary-card__new-best-indicator"
      >
        <IconTrophy />
        New best floor!
      </Badge>
      <CardTitle
        class="text-xl"
        data-test="tower-run-summary-card__title"
      >
        {{
          run.floorsClimbed >= topFloor
            ? 'You reached the top of the Tower!'
            : `Run over at floor ${formatNumber(run.floorsClimbed + 1)}`
        }}
      </CardTitle>
      <CardDescription>
        You climbed {{ countOf(run.floorsClimbed, 'floor') }} and earned
        {{ countOf(run.battlePointsEarned, 'Battle Point') }}.
      </CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <section
        class="flex flex-col gap-2"
        :aria-labelledby="experienceTitleId"
      >
        <h2
          :id="experienceTitleId"
          class="text-sm font-semibold"
        >
          XP from this run
        </h2>
        <ul class="grid grid-cols-1 gap-2 @2xl/main-content:grid-cols-2">
          <ExperienceGainItem
            v-for="{ pokemonId, name, gender, portrait, payment } in paidTeam"
            :key="pokemonId"
            :gain="{ ...payment, name, gender, portrait }"
          />
        </ul>
      </section>
      <div class="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="lg"
          data-test="tower-run-summary-card__start-new-run-button"
          @click="$emit('start-new-run')"
        >
          Start a new run
        </Button>
        <Button
          as-child
          size="lg"
          variant="outline"
        >
          <RouterLink :to="{ name: 'dashboard' }">Back to Dashboard</RouterLink>
        </Button>
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { IconTrophy } from '@tabler/icons-vue';
import { computed, useId } from 'vue';
import { RouterLink } from 'vue-router';
import ExperienceGainItem from '@/shared/components/game/ExperienceGainItem.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { countOf, formatNumber } from '@/shared/lib/utils';
import type { TowerEndedRun } from '../../types/tower';

const props = defineProps<{
  run: TowerEndedRun;
  topFloor: number;
}>();

defineEmits<{
  'start-new-run': [];
}>();

const experienceTitleId = useId();

const paidTeam = computed(() =>
  props.run.team.flatMap(({ payment, ...member }) =>
    payment ? [{ ...member, payment }] : [],
  ),
);
</script>
