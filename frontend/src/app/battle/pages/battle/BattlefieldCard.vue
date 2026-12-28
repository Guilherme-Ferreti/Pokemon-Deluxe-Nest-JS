<template>
  <Card
    class="@container/battlefield relative overflow-hidden"
    data-test="battlefield-card"
    aria-label="Battlefield"
  >
    <BattleSceneBackground :type="battle.type" />
    <CardContent class="relative flex flex-col gap-1 px-3 @sm/battlefield:px-6">
      <div class="battlefield-card__side battlefield-card__side--opponent">
        <BattlefieldCombatantCard
          data-test="battlefield-card__opponent"
          :pokemon="battle.opponent"
        />
        <SpeciesSprite
          :class="[
            'battlefield-card__sprite size-20 @sm/battlefield:size-28',
            {
              'battlefield-card__sprite--fainted':
                battle.status !== 'ongoing' || battle.opponent.isFainted,
            },
          ]"
          :url="battle.opponent.sprite"
          :name="battle.opponent.name"
        />
      </div>
      <div class="battlefield-card__side">
        <SpeciesSprite
          :class="[
            'battlefield-card__sprite size-22 @sm/battlefield:size-32',
            {
              'battlefield-card__sprite--fainted': active.isFainted,
            },
          ]"
          :url="active.sprite"
          :name="active.name"
        />
        <BattlefieldCombatantCard
          data-test="battlefield-card__player"
          :pokemon="active"
        />
      </div>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Card, CardContent } from '@/shared/components/ui/card';
import type { Battle, BattleTeamMember } from '../../types/battle';
import BattlefieldCombatantCard from './BattlefieldCombatantCard.vue';
import BattleSceneBackground from './BattleSceneBackground.vue';

defineProps<{
  battle: Battle;
  active: BattleTeamMember;
}>();
</script>

<style scoped>
@reference '@/css/app.css';

.battlefield-card__side {
  @apply flex flex-col gap-2.5 @sm/battlefield:flex-row @sm/battlefield:items-end @sm/battlefield:justify-start;
}

.battlefield-card__side--opponent {
  @apply items-end @sm/battlefield:items-start @sm/battlefield:justify-end;
}

.battlefield-card__sprite {
  @apply transition-opacity duration-400 motion-reduce:transition-none;
}

.battlefield-card__sprite--fainted {
  @apply opacity-35;
}
</style>
