<template>
  <template v-if="activeRun">
    <EliteFourQuitDialog
      :run="eliteFour"
      :region="activeRun.region"
      :first-member-name="activeRun.steps[0]!.name"
      @quit="goToGyms(activeRun.region)"
    />
    <AppButton
      type="button"
      data-test="battle-result-actions__next-elite-four-button"
      :loading="eliteFour.running === 'continue'"
      :disabled="!!eliteFour.running"
      @click="battleNextMember"
    >
      Next: {{ activeRun.steps.find(({ isCurrent }) => isCurrent)?.name }}
    </AppButton>
  </template>
  <template v-else-if="battle.towerRun">
    <Button
      as-child
      :variant="battle.towerRun.isActive ? 'outline' : 'default'"
    >
      <RouterLink
        data-test="battle-result-actions__back-to-tower-link"
        :to="{ name: 'battle-tower' }"
      >
        Back to the Tower
      </RouterLink>
    </Button>
    <AppButton
      v-if="battle.towerRun.isActive"
      type="button"
      data-test="battle-result-actions__next-floor-button"
      :loading="tower.running === 'climb'"
      @click="climbNextFloor"
    >
      Next floor
    </AppButton>
  </template>
  <template v-else>
    <Button
      as-child
      :variant="battle.area || battle.trainer ? 'outline' : 'default'"
    >
      <RouterLink
        v-if="battle.caughtPokemon"
        data-test="battle-result-actions__view-pokemon-link"
        :to="{
          name: 'box-pokemon',
          params: { pokemonId: battle.caughtPokemon.id },
        }"
      >
        View {{ battle.opponent.name }}
      </RouterLink>
      <RouterLink
        v-else
        :to="{ name: 'dashboard' }"
      >
        Back to Dashboard
      </RouterLink>
    </Button>
    <AppButton
      v-if="battle.area"
      type="button"
      data-test="battle-result-actions__keep-exploring-button"
      :loading="keepExploring.isExploring"
      @click="keepExploring.explore(battle.area)"
    >
      Keep exploring
    </AppButton>
    <Button
      v-else-if="battle.type === 'trainer'"
      as-child
    >
      <RouterLink
        data-test="battle-result-actions__back-to-trainers-link"
        :to="{ name: 'trainers' }"
      >
        Back to Trainers
      </RouterLink>
    </Button>
    <Button
      v-else-if="battle.trainer"
      as-child
    >
      <RouterLink
        data-test="battle-result-actions__back-to-gyms-link"
        :to="{ name: 'gyms', query: { region: gymsRegion } }"
      >
        Back to Gyms
      </RouterLink>
    </Button>
  </template>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { useTowerRun } from '@/app/battle-tower/composables/useTowerRun';
import { useKeepExploring } from '@/app/exploration/composables/useKeepExploring';
import EliteFourQuitDialog from '@/app/gyms/components/EliteFourQuitDialog.vue';
import { useEliteFourRun } from '@/app/gyms/composables/useEliteFourRun';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Button } from '@/shared/components/ui/button';
import type { Region } from '@/shared/lib/labels';
import { useBattleActions } from '../../composables/useBattle';
import type { Battle } from '../../types/battle';

const props = defineProps<{
  battle: Battle;
}>();

const router = useRouter();

const actions = useBattleActions();

const keepExploring = useKeepExploring();

const eliteFour = useEliteFourRun({ onConflict: actions.reload });

const tower = useTowerRun({ onConflict: actions.reload });

const activeRun = computed(() => {
  const { eliteFourRun } = props.battle;

  return eliteFourRun?.status === 'active' ? eliteFourRun : undefined;
});

const gymsRegion = computed(
  () => (props.battle.gym ?? props.battle.eliteFourRun)?.region,
);

async function battleNextMember() {
  if (await eliteFour.continueRun()) await actions.reload();
}

async function climbNextFloor() {
  if (await tower.climb()) await actions.reload();
}

async function goToGyms(region: Region) {
  await router.push({ name: 'gyms', query: { region } });
}
</script>
