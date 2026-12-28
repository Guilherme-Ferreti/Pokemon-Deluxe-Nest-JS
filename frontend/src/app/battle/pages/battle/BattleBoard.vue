<template>
  <BattleHeader :battle="battle" />
  <div
    ref="grid"
    class="grid grid-cols-1 gap-4 @5xl/main-content:grid-cols-[18rem_minmax(0,1fr)_18rem] @5xl/main-content:items-start"
  >
    <div class="battle-board__column @5xl/main-content:col-start-1">
      <BattleTeamRail
        class="order-4 @5xl/main-content:order-0"
        :battle="battle"
      />
    </div>
    <div class="battle-board__column @5xl/main-content:col-start-2">
      <BattlefieldCard
        class="order-1 @5xl/main-content:order-0"
        :battle="battle"
        :active="active"
      />
      <template v-if="battle.status === 'ongoing'">
        <PokemonFaintedCard
          v-if="battle.isAwaitingSendOut"
          class="order-3 @5xl/main-content:order-0"
          :pokemon-name="active.name"
        />
        <MovesCard
          v-else
          :key="activeIndex"
          class="order-3 @5xl/main-content:order-0"
          :moves="active.moves"
        />
        <BattleOptionsCard
          class="order-6 @5xl/main-content:order-0"
          :battle="battle"
        />
      </template>
      <BattleResultCard
        v-else
        class="order-2 @5xl/main-content:order-0"
        :battle="battle"
        :status="battle.status"
      />
    </div>
    <div class="battle-board__column @5xl/main-content:col-start-3">
      <OpponentTeamRail
        v-if="battle.trainer"
        class="order-5 @5xl/main-content:order-0"
        :trainer-name="battle.trainer.shortName"
        :team="battle.opponentTeam"
        :type="battle.type"
      />
      <BattleLogCard
        class="order-7 @5xl/main-content:order-0"
        :log="battle.log"
      />
    </div>
  </div>
  <SendOutSheet
    :open="battle.isAwaitingSendOut && layout.isPhone"
    :team="battle.team"
    :fainted-name="active.name"
  />
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import { provideBattleLayout } from '../../composables/useBattleLayout';
import type { Battle } from '../../types/battle';
import BattlefieldCard from './BattlefieldCard.vue';
import BattleHeader from './BattleHeader.vue';
import BattleLogCard from './BattleLogCard.vue';
import BattleOptionsCard from './BattleOptionsCard.vue';
import BattleResultCard from './BattleResultCard.vue';
import BattleTeamRail from './BattleTeamRail.vue';
import MovesCard from './MovesCard.vue';
import OpponentTeamRail from './OpponentTeamRail.vue';
import PokemonFaintedCard from './PokemonFaintedCard.vue';
import SendOutSheet from './SendOutSheet.vue';

const props = defineProps<{
  battle: Battle;
}>();

const layout = provideBattleLayout(useTemplateRef('grid'));

const activeIndex = computed(() =>
  props.battle.team.findIndex(({ isActive }) => isActive),
);

const active = computed(() => props.battle.team[activeIndex.value]!);
</script>

<style scoped>
@reference '@/css/app.css';

.battle-board__column {
  @apply contents @5xl/main-content:flex @5xl/main-content:min-w-0 @5xl/main-content:flex-col @5xl/main-content:gap-4;
}
</style>
