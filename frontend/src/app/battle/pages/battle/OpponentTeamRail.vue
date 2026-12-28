<template>
  <Card data-test="opponent-team-rail">
    <CardHeader>
      <CardTitle class="flex items-center gap-1.5">
        {{ trainerName }}'s team
        <Tooltip>
          <TooltipTrigger as-child>
            <button
              type="button"
              class="rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
              data-test="opponent-team-rail__info-button"
              :aria-label="`About ${trainerName}'s team: ${hint}`"
            >
              <IconInfoCircle
                class="size-4"
                aria-hidden="true"
              />
            </button>
          </TooltipTrigger>
          <TooltipContent>{{ hint }}</TooltipContent>
        </Tooltip>
      </CardTitle>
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
            class="flex items-center gap-2 rounded-lg border border-border py-2 pr-2.5 pl-2"
            :class="member.isRevealed ? 'bg-card' : 'border-dashed bg-muted'"
            :data-test="`opponent-team-rail__pokemon-${index + 1}`"
          >
            <template v-if="member.isRevealed">
              <PokemonDetailsButton :pokemon="member" />
              <TeamRailMemberBody
                :class="{ 'opacity-50': member.isFainted }"
                :pokemon="member"
              />
            </template>
            <span
              v-else
              class="flex min-h-10 items-center pl-12 text-sm font-semibold text-muted-foreground"
            >
              Not sent out yet
            </span>
          </li>
        </ul>
      </TeamRailGroup>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { IconInfoCircle } from '@tabler/icons-vue';
import { computed } from 'vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import type { BattleOpponentTeamMember, BattleType } from '../../types/battle';
import PokemonDetailsButton from './PokemonDetailsButton.vue';
import TeamRailGroup from './TeamRailGroup.vue';
import TeamRailMemberBody from './TeamRailMemberBody.vue';

const props = defineProps<{
  trainerName: string;
  team: BattleOpponentTeamMember[];
  type: BattleType;
}>();

const hint = computed(() =>
  props.type === 'gym' || props.type === 'elite-four'
    ? "Pokémon are revealed as they're sent out."
    : 'The whole team is shown from the start.',
);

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
