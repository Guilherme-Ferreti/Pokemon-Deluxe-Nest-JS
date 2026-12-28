<template>
  <div
    class="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3"
    :data-test="`trainer-${trainer.slug}-row`"
  >
    <div class="flex min-w-0 items-center gap-3">
      <TrainerAvatar
        :name="trainer.name"
        :sprite="trainer.sprite"
      />
      <div class="flex min-w-0 flex-col gap-1">
        <span class="flex flex-wrap items-center gap-2">
          <span class="font-semibold">{{ trainer.name }}</span>
          <Badge
            v-if="trainer.hasShiny"
            variant="outline"
            class="border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-300"
          >
            Has a shiny
          </Badge>
        </span>
        <span class="text-sm text-muted-foreground tabular-nums">
          {{ trainer.team.length }} Pokémon · Lv {{ trainer.levelRange }}
        </span>
        <PokemonTypeBadges :types="trainer.types" />
      </div>
    </div>
    <div class="ml-auto flex flex-wrap items-center justify-end gap-3">
      <div class="flex flex-col items-end">
        <MoneyAmount
          class="font-semibold"
          :amount="trainer.payout"
        />
        <span
          v-if="trainer.estimatedPayout < trainer.payout"
          class="text-xs text-muted-foreground"
          :data-test="`trainer-${trainer.slug}-row__estimated-payout`"
        >
          You'd get about {{ formatMoney(trainer.estimatedPayout) }} (your team
          is stronger)
        </span>
      </div>
      <TrainerTeamDialog :trainer="trainer" />
      <TrainerChallengeButton
        variant="outline"
        :trainer-id="trainer.id"
        :data-test="`trainer-${trainer.slug}-row__challenge-button`"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import TrainerAvatar from '@/shared/components/game/TrainerAvatar.vue';
import { Badge } from '@/shared/components/ui/badge';
import { formatMoney } from '@/shared/lib/utils';
import type { Trainer } from '../../types/trainer';
import TrainerChallengeButton from './TrainerChallengeButton.vue';
import TrainerTeamDialog from './TrainerTeamDialog.vue';

defineProps<{
  trainer: Trainer;
}>();
</script>
