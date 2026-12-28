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
    <CardContent class="flex flex-col gap-4">
      <BattlePayoutReward
        v-if="battle.payout && battle.trainer"
        :payout="battle.payout"
        :trainer-name="battle.trainer.name"
      />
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
        No XP this time: {{ noExperienceReason }}
      </p>
    </CardContent>
    <CardFooter class="flex-wrap justify-end gap-2">
      <Button
        as-child
        :variant="battle.area || battle.trainer ? 'outline' : 'default'"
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
      <Button
        v-else-if="battle.trainer"
        as-child
      >
        <RouterLink
          data-test="battle-result-card__back-to-trainers-link"
          :to="{ name: 'trainers' }"
        >
          Back to Trainers
        </RouterLink>
      </Button>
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
import BattlePayoutReward from './BattlePayoutReward.vue';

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

const noExperienceReason = computed(() => {
  const { trainer, opponent } = props.battle;

  return trainer
    ? `none of ${trainer.name}'s Pokémon were knocked out.`
    : `the wild ${opponent.name} wasn't knocked out or caught.`;
});

const wildHeadings = computed<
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

const heading = computed(() => {
  const { trainer } = props.battle;

  if (!trainer) return wildHeadings.value[props.status];

  return props.status === 'won'
    ? { title: `You beat ${trainer.name}!` }
    : {
        title: `You lost to ${trainer.name}`,
        description: 'No money this time.',
      };
});
</script>
