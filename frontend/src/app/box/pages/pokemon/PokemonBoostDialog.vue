<template>
  <PokemonBlockedButton
    v-if="blockedReason && !isOpen"
    data-test="pokemon-boost-dialog__open-button"
    :reason="blockedReason"
  >
    <IconArrowUp />
    Boost
  </PokemonBlockedButton>
  <Dialog
    v-else
    v-model:open="isOpen"
    @update:open="(open) => open && resetDialog()"
  >
    <DialogTrigger as-child>
      <Button
        type="button"
        variant="outline"
        data-test="pokemon-boost-dialog__open-button"
      >
        <IconArrowUp />
        Boost
      </Button>
    </DialogTrigger>
    <DialogContent data-test="pokemon-boost-dialog">
      <PokemonBoostResult
        v-if="boostResult"
        :result="boostResult"
        :stones-left="pokemon.boostStones.quantity"
        :can-use-more="canUseStones"
        @use-more="resetDialog"
      />
      <div
        v-else
        class="flex flex-col gap-4"
      >
        <DialogHeader>
          <DialogTitle>Use boost stones</DialogTitle>
          <DialogDescription>
            Each stone that works adds +1 boost. Failed stones are used up.
          </DialogDescription>
        </DialogHeader>
        <div class="flex items-center justify-center gap-6">
          <span class="flex flex-col">
            <span class="text-xs text-muted-foreground">Boost now</span>
            <span
              class="text-center text-2xl font-bold tabular-nums"
              data-test="pokemon-boost-dialog__boost-indicator"
            >
              +{{ pokemon.boost }}
            </span>
          </span>
          <span class="flex flex-col">
            <span class="text-xs text-muted-foreground">You own</span>
            <span
              class="text-center text-2xl font-bold tabular-nums"
              data-test="pokemon-boost-dialog__owned-indicator"
            >
              {{ pokemon.boostStones.quantity }}
            </span>
          </span>
          <span
            v-if="pokemon.boostStones.failureChance !== null"
            class="flex flex-col"
          >
            <span class="text-xs text-muted-foreground">Failure chance</span>
            <span
              class="text-center text-2xl font-bold tabular-nums"
              data-test="pokemon-boost-dialog__failure-indicator"
            >
              {{ pokemon.boostStones.failureChance }}%
            </span>
          </span>
        </div>
        <p
          v-if="pokemon.boostStones.quantity === 0"
          class="text-sm text-muted-foreground"
          data-test="pokemon-boost-dialog__no-stones-text"
        >
          You don't own any boost stones. Buy them in the shop.
        </p>
        <FieldSet v-if="canUseStones">
          <FieldLegend variant="label">How many</FieldLegend>
          <RadioGroup
            v-model="mode"
            class="gap-2"
          >
            <AppChoiceCard
              data-test="pokemon-boost-dialog__count-mode-radio"
              value="count"
            >
              <span class="flex flex-wrap items-center gap-2">
                Use up to
                <AppQuantityInput
                  v-model="stoneCount"
                  label="Stones"
                  data-test="pokemon-boost-dialog__stone-count-input"
                  :max="pokemon.boostStones.quantity"
                  @focusin="mode = 'count'"
                />
                stones
              </span>
            </AppChoiceCard>
            <AppChoiceCard
              data-test="pokemon-boost-dialog__target-mode-radio"
              value="target"
            >
              <span class="flex flex-wrap items-center gap-2">
                Use until +
                <AppQuantityInput
                  v-model="targetBoost"
                  label="Target boost"
                  data-test="pokemon-boost-dialog__target-boost-input"
                  :min="pokemon.boost + 1"
                  :max="pokemon.boostStones.maxBoost"
                  @focusin="mode = 'target'"
                />
                boost
              </span>
            </AppChoiceCard>
          </RadioGroup>
        </FieldSet>
        <DialogFooter>
          <DialogClose as-child>
            <Button
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </DialogClose>
          <AppButton
            type="button"
            data-test="pokemon-boost-dialog__submit-button"
            :disabled="!canUseStones"
            :loading="boost.isRunning"
            @click="useStones"
          >
            Use stones
          </AppButton>
        </DialogFooter>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { IconArrowUp } from '@tabler/icons-vue';
import { computed, ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import AppQuantityInput from '@/shared/components/form/AppQuantityInput.vue';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import { FieldLegend, FieldSet } from '@/shared/components/ui/field';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { apiPost } from '@/shared/lib/api';
import { usePokemonAction } from '../../composables/usePokemonAction';
import { TRADE_HOLD_REASON } from '../../lib/trade-hold';
import type { BoostResult, PokemonDetails } from '../../types/pokemon-details';
import PokemonBlockedButton from './PokemonBlockedButton.vue';
import PokemonBoostResult from './PokemonBoostResult.vue';

const DEFAULT_STONE_COUNT = 20;
const DEFAULT_BOOST_STEP = 10;

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const isOpen = ref(false);
const mode = ref<'count' | 'target'>('count');
const stoneCount = ref(1);
const targetBoost = ref(1);
const boostResult = ref<BoostResult>();

const isAtMaxBoost = computed(
  () => props.pokemon.boost >= props.pokemon.boostStones.maxBoost,
);

const canUseStones = computed(
  () => props.pokemon.boostStones.quantity > 0 && !isAtMaxBoost.value,
);

const blockedReason = computed(() => {
  if (props.pokemon.isOnTradeHold) return TRADE_HOLD_REASON;

  return isAtMaxBoost.value ? 'This Pokémon is at maximum boost level' : null;
});

const boost = usePokemonAction({
  send: (input: { maxStones: number; targetBoost?: number }) =>
    apiPost<BoostResult>(`/box/${props.pokemon.id}/boost`, input),
  onSuccess: (result) => (boostResult.value = result),
});

function useStones() {
  return boost.run(
    mode.value === 'count'
      ? { maxStones: stoneCount.value }
      : {
          maxStones: props.pokemon.boostStones.quantity,
          targetBoost: targetBoost.value,
        },
  );
}

function resetDialog() {
  const { boost: currentBoost, boostStones } = props.pokemon;

  boostResult.value = undefined;
  mode.value = 'count';
  stoneCount.value = Math.max(
    1,
    Math.min(DEFAULT_STONE_COUNT, boostStones.quantity),
  );
  targetBoost.value = Math.min(
    currentBoost + DEFAULT_BOOST_STEP,
    boostStones.maxBoost,
  );
}
</script>
