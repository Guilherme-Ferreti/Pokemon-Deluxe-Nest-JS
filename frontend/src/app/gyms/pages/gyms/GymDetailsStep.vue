<template>
  <DialogHeader class="flex-row items-center gap-3 text-left">
    <TrainerAvatar
      :name="gym.fullName"
      :sprite="gym.sprite"
    />
    <div class="flex flex-col gap-1">
      <DialogTitle>{{ gym.fullName }}</DialogTitle>
      <DialogDescription class="flex flex-wrap items-center gap-1.5">
        {{ gym.badgeName }}
        <PokemonTypeBadges
          v-if="gym.gymType"
          :types="[gym.gymType]"
        />
      </DialogDescription>
    </div>
  </DialogHeader>
  <div class="flex flex-col gap-2">
    <strong class="text-sm">
      {{ gym.name }}'s team · {{ gym.team.length }} Pokémon
    </strong>
    <ul class="flex flex-wrap gap-3">
      <li
        v-for="member in gym.team"
        :key="member.id"
        class="flex flex-col items-center gap-1 rounded-lg border p-2 text-center text-xs"
      >
        <SpeciesPortrait
          class="size-10"
          :url="member.portrait"
          :name="member.name"
        />
        <span class="font-medium">{{ member.name }}</span>
        <span class="text-muted-foreground tabular-nums">
          Lv {{ member.level }}
        </span>
      </li>
    </ul>
  </div>
  <p
    class="text-sm"
    data-test="gym-challenge-dialog__rule-indicator"
  >
    <strong>Rule:</strong> bring up to {{ gym.team.length }} Pokémon from your
    party.
    <span class="text-muted-foreground tabular-nums">
      Win: {{ formatMoney(gym.payout)
      }}{{
        gym.isWon
          ? `. You already have the ${gym.badgeName}.`
          : ` and the ${gym.badgeName}.`
      }}
    </span>
  </p>
  <DialogFooter>
    <DialogClose as-child>
      <Button
        type="button"
        variant="outline"
      >
        Close
      </Button>
    </DialogClose>
    <Button
      type="button"
      data-test="gym-challenge-dialog__choose-team-button"
      :disabled="actions.isBattleOngoing"
      @click="$emit('challenge')"
    >
      Challenge
    </Button>
  </DialogFooter>
</template>

<script setup lang="ts">
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import TrainerAvatar from '@/shared/components/game/TrainerAvatar.vue';
import { Button } from '@/shared/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { formatMoney } from '@/shared/lib/utils';
import { useGymActions } from '../../composables/useGyms';
import type { Gym } from '../../types/gym';

defineProps<{
  gym: Gym;
}>();

defineEmits<{
  challenge: [];
}>();

const actions = useGymActions();
</script>
