<template>
  <Card
    class="gap-4 px-6"
    data-test="elite-four-card"
  >
    <div class="flex items-start justify-between gap-2">
      <div class="flex flex-col gap-0.5">
        <h2 class="text-lg font-semibold">{{ regionLabel }} Elite Four</h2>
        <p
          v-if="isUnlocked"
          class="text-sm text-muted-foreground"
        >
          Four battles, then the Champion, in order, with your party in party
          order. Your party is healed after each battle. Losing or forfeiting
          ends the run. Beating the Champion the first time pays
          {{ formatMoney(eliteFour.championPrize) }}.
        </p>
      </div>
      <Badge
        v-if="eliteFour.isChampionBeaten"
        variant="outline"
        class="shrink-0 border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-500 dark:bg-amber-950 dark:text-amber-300"
        data-test="elite-four-card__champion-indicator"
      >
        Champion ✓
      </Badge>
    </div>
    <template v-if="isUnlocked">
      <EliteFourMembers
        :members="eliteFour.members"
        :stage="stage"
      />
      <div class="flex flex-wrap items-center gap-2">
        <template v-if="stage">
          <AppButton
            type="button"
            data-test="elite-four-card__continue-button"
            :loading="actions.eliteFour.running === 'continue'"
            :disabled="isBlocked"
            @click="actions.continueEliteFour"
          >
            Continue: battle {{ eliteFour.members[stage - 1]?.name }}
          </AppButton>
          <EliteFourQuitDialog
            :run="actions.eliteFour"
            :region="region"
            :first-member-name="eliteFour.members[0]!.name"
            :disabled="actions.isBattleOngoing"
            @quit="$emit('quit')"
          />
        </template>
        <template v-else>
          <AppButton
            type="button"
            data-test="elite-four-card__start-button"
            :variant="eliteFour.isChampionBeaten ? 'outline' : 'default'"
            :loading="actions.eliteFour.running === 'start'"
            :disabled="isBlocked || !!eliteFour.activeRun"
            @click="actions.startEliteFour"
          >
            {{
              eliteFour.isChampionBeaten
                ? 'Challenge again'
                : 'Start the Elite Four'
            }}
          </AppButton>
          <span
            v-if="note"
            class="text-sm text-muted-foreground"
          >
            {{ note }}
          </span>
        </template>
      </div>
    </template>
    <p
      v-else
      class="flex items-center gap-3 text-sm text-muted-foreground"
      data-test="elite-four-card__locked-indicator"
    >
      <IconLock class="size-5 shrink-0" />
      Earn all {{ gymCount }} {{ regionLabel }} badges to challenge the Elite
      Four. {{ gymCount - badgeCount }} to go.
    </p>
  </Card>
</template>

<script setup lang="ts">
import { IconLock } from '@tabler/icons-vue';
import { computed } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import { regionLabels, type Region } from '@/shared/lib/labels';
import { formatMoney } from '@/shared/lib/utils';
import EliteFourQuitDialog from '../../components/EliteFourQuitDialog.vue';
import { useGymActions } from '../../composables/useGyms';
import type { EliteFourRegion } from '../../types/gym';
import EliteFourMembers from './EliteFourMembers.vue';

const props = defineProps<{
  region: Region;
  eliteFour: EliteFourRegion;
  gymCount: number;
  badgeCount: number;
}>();

defineEmits<{
  quit: [];
}>();

const actions = useGymActions();

const regionLabel = computed(() => regionLabels[props.region]);

const isUnlocked = computed(
  () => props.gymCount > 0 && props.badgeCount === props.gymCount,
);

const isBlocked = computed(
  () => actions.isBattleOngoing || !!actions.eliteFour.running,
);

const stage = computed(() => {
  const { activeRun } = props.eliteFour;

  return activeRun?.region === props.region ? activeRun.stage : undefined;
});

const note = computed(() => {
  const { activeRun, isChampionBeaten, championPrize, members } =
    props.eliteFour;

  if (activeRun) {
    return `Finish or quit your ${regionLabels[activeRun.region]} Elite Four run first.`;
  }

  if (!isChampionBeaten) return undefined;

  const champion = members.find(({ role }) => role === 'champion');

  return `You earned ${formatMoney(championPrize)} for beating ${champion?.fullName} the first time. Later wins pay no prize.`;
});
</script>
