<template>
  <Card
    class="animate-in delay-500 duration-450 fill-mode-both fade-in slide-in-from-bottom-4 motion-reduce:animate-none"
    data-test="battle-result-card"
  >
    <CardHeader>
      <CardTitle
        class="text-xl font-bold sm:text-2xl"
        data-test="battle-result-card__title"
      >
        {{ heading.title }}
      </CardTitle>
      <CardDescription v-if="heading.description">
        {{ heading.description }}
      </CardDescription>
    </CardHeader>
    <CardContent>
      <section
        v-if="battle.experienceGains.length > 0"
        class="flex flex-col gap-2"
        :aria-labelledby="experienceTitleId"
      >
        <h3
          :id="experienceTitleId"
          class="text-sm font-semibold"
        >
          XP gained
        </h3>
        <ul
          class="flex flex-col gap-2"
          data-test="battle-result-card__xp-gains-list"
        >
          <BattleExperienceGainItem
            v-for="(gain, index) in battle.experienceGains"
            :key="index"
            :gain="gain"
          />
        </ul>
      </section>
      <p
        v-else
        class="rounded-lg bg-muted p-3 text-sm text-muted-foreground"
        data-test="battle-result-card__no-experience-empty-state"
      >
        No XP this time: the wild {{ battle.opponent.name }} wasn't knocked out
        or caught.
      </p>
    </CardContent>
    <CardFooter class="flex-wrap justify-end gap-2">
      <Button
        as-child
        :variant="battle.area ? 'outline' : 'default'"
      >
        <RouterLink
          v-if="battle.caughtPokemon"
          data-test="battle-result-card__view-pokemon-link"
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
        data-test="battle-result-card__keep-exploring-button"
        :loading="keepExploring.isExploring"
        @click="keepExploring.explore(battle.area)"
      >
        Keep exploring
      </AppButton>
    </CardFooter>
  </Card>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';
import { RouterLink } from 'vue-router';
import { useKeepExploring } from '@/app/exploration/composables/useKeepExploring';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import type { Battle, BattleStatus } from '../../types/battle';
import BattleExperienceGainItem from './BattleExperienceGainItem.vue';

type EndedStatus = Exclude<BattleStatus, 'ongoing'>;

const props = defineProps<{
  battle: Battle;
  status: EndedStatus;
}>();

const keepExploring = useKeepExploring();

const experienceTitleId = useId();

const caughtDescription = computed(() => {
  if (!props.battle.caughtPokemon) return undefined;

  const { pokeballName, inParty } = props.battle.caughtPokemon;
  const article = /^[aeiou]/i.test(pokeballName) ? 'an' : 'a';
  const destination = inParty ? "It's in your party." : "It's in your Box.";

  return `Caught with ${article} ${pokeballName}. ${destination}`;
});

const headings = computed<
  Record<EndedStatus, { title: string; description?: string }>
>(() => {
  const { name } = props.battle.opponent;

  return {
    won: { title: 'You won!', description: `The wild ${name} fainted.` },
    lost: { title: `You lost to the wild ${name}` },
    forfeited: { title: 'You got away safely' },
    caught: {
      title: `Gotcha! ${name} was caught`,
      description: caughtDescription.value,
    },
  };
});

const heading = computed(() => headings.value[props.status]);
</script>
