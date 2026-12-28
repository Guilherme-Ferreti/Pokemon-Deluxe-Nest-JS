<template>
  <Card data-test="opponent-team-rail">
    <CardHeader>
      <CardTitle>{{ trainerName }}'s team</CardTitle>
    </CardHeader>
    <CardContent class="flex flex-col gap-3">
      <TeamRailGroup
        v-for="group in groups"
        :key="group.heading"
        :heading="group.heading"
      >
        <ul class="flex flex-col gap-2">
          <li
            v-for="{ member, index } in group.members"
            :key="index"
            class="flex items-center gap-2 rounded-lg border border-border bg-card py-2 pr-2.5 pl-2"
            :data-test="`opponent-team-rail__pokemon-${index + 1}`"
          >
            <PokemonDetailsButton :pokemon="member" />
            <TeamRailMemberBody
              :class="{ 'opacity-50': member.isFainted }"
              :pokemon="member"
            />
          </li>
        </ul>
      </TeamRailGroup>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import type { BattleTeamMember } from '../../types/battle';
import PokemonDetailsButton from './PokemonDetailsButton.vue';
import TeamRailGroup from './TeamRailGroup.vue';
import TeamRailMemberBody from './TeamRailMemberBody.vue';

const props = defineProps<{
  trainerName: string;
  team: BattleTeamMember[];
}>();

const groups = computed(() => {
  const members = props.team.map((member, index) => ({ member, index }));

  return [
    {
      heading: 'In battle',
      members: members.filter(({ member }) => member.isActive),
    },
    {
      heading: 'Rest of the team',
      members: members.filter(({ member }) => !member.isActive),
    },
  ].filter((group) => group.members.length > 0);
});
</script>
