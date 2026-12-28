<template>
  <p
    v-if="pokeballs.length === 0"
    class="rounded-lg bg-muted p-3 text-sm text-muted-foreground"
    data-test="ball-picker-list__empty-state"
  >
    You have no balls left.
  </p>
  <div
    v-else
    class="flex flex-col gap-4"
    data-test="ball-picker-list"
  >
    <RadioGroup
      v-model="pokeballId"
      class="-m-1 max-h-80 scrollbar-thin gap-2 overflow-y-auto overscroll-contain p-1"
      aria-label="Choose a ball"
      :disabled="!!actions.running"
    >
      <AppChoiceCard
        v-for="pokeball in pokeballs"
        :key="pokeball.id"
        :data-test="`ball-picker-list__ball-${pokeball.slug}-radio`"
        :value="pokeball.id"
      >
        <ItemSprite
          class="shrink-0"
          :name="pokeball.name"
          :url="pokeball.sprite"
        />
        <span
          class="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm font-medium"
        >
          {{ pokeball.name }}
          <Badge
            v-if="pokeball.isBoosted"
            variant="outline"
            class="border-green-600/40 bg-green-50 text-green-700 dark:border-green-400/40 dark:bg-green-950 dark:text-green-400"
          >
            Boosted
          </Badge>
        </span>
        <strong class="text-sm tabular-nums">
          <span class="sr-only">Catch rate</span>
          {{ formatMultiplier(pokeball.multiplier) }}
        </strong>
        <span
          class="w-20 text-right text-xs text-muted-foreground tabular-nums"
        >
          {{ pokeball.quantity }} left
        </span>
      </AppChoiceCard>
    </RadioGroup>
    <AppButton
      type="button"
      class="self-end"
      data-test="ball-picker-list__throw-button"
      :loading="!!actions.running"
      @click="throwBall"
    >
      Throw ball
    </AppButton>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import { Badge } from '@/shared/components/ui/badge';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { formatMultiplier } from '@/shared/lib/stats';
import { useBattleActions } from '../../composables/useBattle';
import type { BattlePokeball } from '../../types/battle';

const props = defineProps<{
  pokeballs: BattlePokeball[];
}>();

const emit = defineEmits<{
  thrown: [];
}>();

const actions = useBattleActions();

const pokeballId = ref(props.pokeballs[0]?.id ?? '');

async function throwBall() {
  if (await actions.throwBall(pokeballId.value)) emit('thrown');
}
</script>
