<template>
  <Card
    class="mx-auto w-full max-w-md items-center gap-4 px-6 text-center"
    data-test="trainer-encounter-card"
  >
    <div
      class="flex size-40 items-center justify-center rounded-full bg-muted text-muted-foreground"
      aria-hidden="true"
    >
      <IconUser class="size-16" />
    </div>
    <div class="flex flex-col items-center gap-2">
      <Badge variant="secondary">Trainer</Badge>
      <h2
        class="text-xl font-bold"
        data-test="trainer-encounter-card__title"
      >
        {{ encounter.name }} wants to battle!
      </h2>
      <ul
        class="flex flex-wrap justify-center gap-1.5"
        aria-label="Trainer's team"
      >
        <li
          v-for="(member, index) in encounter.team"
          :key="index"
          class="rounded-lg border p-1"
        >
          <SpeciesPortrait
            class="size-10"
            :url="member.portrait"
            :name="member.name"
          />
        </li>
      </ul>
      <span class="text-sm text-muted-foreground tabular-nums">
        {{ encounter.team.length }} Pokémon · Lv {{ encounter.levelRange }} ·
        pays
        <MoneyAmount
          class="font-semibold text-foreground"
          :amount="encounter.payout"
        />
      </span>
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <slot />
    </div>
  </Card>
</template>

<script setup lang="ts">
import { IconUser } from '@tabler/icons-vue';
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';
import type { TrainerEncounter } from '../../types/exploration';

defineProps<{
  encounter: TrainerEncounter;
}>();
</script>
