<template>
  <PokemonBlockedButton
    v-if="blockedReason"
    data-test="pokemon-evolve-dialog__open-button"
    :reason="blockedReason"
  >
    <IconSparkles />
    Evolve
  </PokemonBlockedButton>
  <Dialog
    v-else
    v-model:open="isOpen"
    @update:open="(open) => open && resetDialog()"
  >
    <DialogTrigger as-child>
      <Button
        type="button"
        data-test="pokemon-evolve-dialog__open-button"
        :variant="canEvolve ? 'default' : 'outline'"
      >
        <IconSparkles />
        Evolve
      </Button>
    </DialogTrigger>
    <DialogContent
      class="flex max-h-[85dvh] flex-col"
      data-test="pokemon-evolve-dialog"
    >
      <PokemonEvolveConfirmation
        v-if="isConfirming && selectedOption"
        :pokemon="pokemon"
        :option="selectedOption"
        :loading="evolve.isRunning"
        @back="isConfirming = false"
        @evolve="evolve.run(selectedOption)"
      />
      <div
        v-else
        class="flex min-h-0 flex-1 flex-col gap-4"
      >
        <DialogHeader>
          <DialogTitle>Evolve {{ pokemon.name }}</DialogTitle>
          <DialogDescription>
            <template v-if="canEvolve">Choose an evolution.</template>
            <template v-else>{{ pokemon.name }} can't evolve yet.</template>
          </DialogDescription>
        </DialogHeader>
        <RadioGroup
          v-model="selectedOptionId"
          class="-mx-1 min-h-0 flex-1 scrollbar-thin gap-2 overflow-y-auto px-1 py-1"
          aria-label="Evolutions"
          data-test="pokemon-evolve-dialog__option-list"
        >
          <AppChoiceCard
            v-for="option in pokemon.evolutionOptions"
            :key="option.id"
            :data-test="`pokemon-evolve-dialog__option-${option.id}-radio`"
            :value="option.id"
            :disabled="!option.isAllowed"
          >
            <SpeciesPortrait
              class="size-10"
              :url="option.portrait"
              :name="option.name"
            />
            <span class="flex min-w-0 flex-col gap-1">
              <span class="text-sm font-medium">
                {{ option.name }}
              </span>
              <span
                class="text-xs text-muted-foreground"
                :data-test="`pokemon-evolve-dialog__option-${option.id}-requirement-text`"
              >
                Evolves
                <EvolutionRequirementText
                  :min-level="option.minLevel"
                  :evolution-item="option.evolutionItem"
                  :gender="option.gender"
                />
              </span>
            </span>
          </AppChoiceCard>
        </RadioGroup>
        <DialogFooter>
          <DialogClose as-child>
            <Button
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </DialogClose>
          <Button
            v-if="canEvolve"
            type="button"
            data-test="pokemon-evolve-dialog__continue-button"
            :disabled="!selectedOption"
            @click="isConfirming = true"
          >
            Continue
          </Button>
        </DialogFooter>
      </div>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { IconSparkles } from '@tabler/icons-vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import EvolutionRequirementText from '@/shared/components/game/EvolutionRequirementText.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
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
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { apiPost } from '@/shared/lib/api';
import { usePokemonAction } from '../../composables/usePokemonAction';
import { TRADE_HOLD_REASON } from '../../lib/trade-hold';
import type {
  EvolutionOption,
  PokemonDetails,
} from '../../types/pokemon-details';
import PokemonBlockedButton from './PokemonBlockedButton.vue';
import PokemonEvolveConfirmation from './PokemonEvolveConfirmation.vue';

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const isOpen = ref(false);
const isConfirming = ref(false);
const selectedOptionId = ref<string>();

const allowedOptions = computed(() =>
  props.pokemon.evolutionOptions.filter(({ isAllowed }) => isAllowed),
);

const canEvolve = computed(() => allowedOptions.value.length > 0);

const selectedOption = computed(() =>
  allowedOptions.value.find(({ id }) => id === selectedOptionId.value),
);

const blockedReason = computed(() => {
  if (props.pokemon.isOnTradeHold) return TRADE_HOLD_REASON;

  return props.pokemon.evolutionOptions.length === 0
    ? 'This Pokémon cannot evolve any further'
    : null;
});

const evolve = usePokemonAction({
  send: ({ id }: EvolutionOption) =>
    apiPost<void>(`/box/${props.pokemon.id}/evolve`, {
      speciesEvolutionId: id,
    }),
  onSuccess: (_, { name }) => {
    isOpen.value = false;

    toast.success('Evolved!', {
      description: `Your ${props.pokemon.name} evolved into ${name}.`,
    });
  },
});

function resetDialog() {
  isConfirming.value = false;
  selectedOptionId.value = allowedOptions.value[0]?.id;
}
</script>
