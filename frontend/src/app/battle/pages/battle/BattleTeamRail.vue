<template>
  <Card data-test="battle-team-rail">
    <CardHeader>
      <CardTitle>Your team</CardTitle>
    </CardHeader>
    <CardContent class="flex flex-col gap-3">
      <TeamRailGroup heading="In battle">
        <div
          class="flex items-center gap-2 rounded-lg border border-border bg-card py-2 pr-2.5 pl-2"
          data-test="battle-team-rail__active-pokemon"
        >
          <PokemonDetailsButton :pokemon="active" />
          <TeamRailMemberBody
            :class="{ 'opacity-50': active.isFainted }"
            :pokemon="active"
          />
        </div>
      </TeamRailGroup>
      <TeamRailGroup
        v-if="battle.team.length > 1"
        heading="Bench"
      >
        <BattleTeamRadioGroup
          v-model="combatantIndex"
          has-details-buttons
          :team="battle.team"
          :disabled="!isOngoing || !!actions.running"
        />
      </TeamRailGroup>
      <AppButton
        v-if="isOngoing && battle.team.length > 1"
        type="button"
        size="lg"
        class="self-end"
        data-test="battle-team-rail__choose-button"
        :variant="battle.isAwaitingSendOut ? 'default' : 'outline'"
        :loading="
          actions.running === 'send-out' || actions.running === 'switch'
        "
        :disabled="!!actions.running || combatantIndex === null"
        @click="choosePokemon"
      >
        {{ battle.isAwaitingSendOut ? 'Send out' : 'Switch' }}
      </AppButton>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { useBattleActions } from '../../composables/useBattle';
import type { Battle } from '../../types/battle';
import BattleTeamRadioGroup from './BattleTeamRadioGroup.vue';
import PokemonDetailsButton from './PokemonDetailsButton.vue';
import TeamRailGroup from './TeamRailGroup.vue';
import TeamRailMemberBody from './TeamRailMemberBody.vue';

const props = defineProps<{
  battle: Battle;
}>();

const actions = useBattleActions();

const combatantIndex = ref<string | null>(null);

const isOngoing = computed(() => props.battle.status === 'ongoing');

const active = computed(() =>
  props.battle.team.find(({ isActive }) => isActive)!,
);

async function choosePokemon() {
  const index = Number(combatantIndex.value);

  await (props.battle.isAwaitingSendOut
    ? actions.sendOutPokemon(index)
    : actions.switchPokemon(index));

  combatantIndex.value = null;
}
</script>
