<template>
  <RadioGroup
    v-model="combatantIndex"
    aria-label="Bench"
    class="grid grid-cols-1 gap-2 @md:grid-cols-2 @2xl:grid-cols-3 @5xl:flex @5xl:flex-col"
    :disabled="disabled"
  >
    <AppChoiceCard
      v-for="{ member, index } in bench"
      :key="index"
      :data-test="`battle-team-radio-group__pokemon-${index + 1}-radio`"
      :value="String(index)"
      :disabled="disabled || member.isFainted"
    >
      <template
        v-if="hasDetailsButtons"
        #leading
      >
        <PokemonDetailsButton :pokemon="member" />
      </template>
      <SpeciesPortrait
        v-if="!hasDetailsButtons"
        class="m-0.5 size-9 shrink-0"
        :class="{ grayscale: member.isFainted }"
        :url="member.portrait"
        :name="member.name"
      />
      <TeamRailMemberBody :pokemon="member" />
    </AppChoiceCard>
  </RadioGroup>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import type { BattleTeamMember } from '../../types/battle';
import PokemonDetailsButton from './PokemonDetailsButton.vue';
import TeamRailMemberBody from './TeamRailMemberBody.vue';

const props = defineProps<{
  team: BattleTeamMember[];
  disabled?: boolean;
  hasDetailsButtons?: boolean;
}>();

const combatantIndex = defineModel<string | null>({ required: true });

const bench = computed(() =>
  props.team
    .map((member, index) => ({ member, index }))
    .filter(({ member }) => !member.isActive),
);
</script>
