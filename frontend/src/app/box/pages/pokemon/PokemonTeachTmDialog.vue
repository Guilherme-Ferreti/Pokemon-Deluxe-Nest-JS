<template>
  <PokemonBlockedButton
    v-if="pokemon.isOnTradeHold"
    data-test="pokemon-teach-tm-dialog__open-button"
    :reason="TRADE_HOLD_REASON"
  >
    Teach TM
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
        data-test="pokemon-teach-tm-dialog__open-button"
      >
        Teach TM
      </Button>
    </DialogTrigger>
    <DialogScrollContent
      class="flex flex-col gap-4 max-sm:my-0 max-sm:min-h-dvh max-sm:max-w-none max-sm:rounded-none sm:max-w-3xl"
      data-test="pokemon-teach-tm-dialog"
    >
      <DialogHeader>
        <DialogTitle>Teach a TM</DialogTitle>
        <DialogDescription>
          The TM is used up. The move joins {{ pokemon.name }}'s known moves.
        </DialogDescription>
      </DialogHeader>
      <AppEmptyState
        v-if="pokemon.tms.length === 0"
        title="You don't own any TMs"
        description="Buy TMs in the shop or win them in battles."
        data-test="pokemon-teach-tm-dialog__no-tms-empty-state"
        :icon="IconDisc"
      />
      <template v-else>
        <InputGroup class="bg-background shadow-xs">
          <InputGroupInput
            v-model="search"
            type="search"
            placeholder="Search by name or number"
            autocomplete="off"
            aria-label="Search by name or number"
            data-test="pokemon-teach-tm-dialog__search-input"
          />
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
        </InputGroup>
        <AppFilterChipGroup
          v-model="selectedType"
          label="Filter by type"
          all-label="All types"
          test-id-prefix="pokemon-teach-tm-dialog__type"
          :options="typeOptions"
        />
        <RadioGroup
          v-if="visibleTms.length > 0"
          v-model="selectedTmId"
          class="gap-2 sm:grid-cols-2"
          aria-label="TMs"
          data-test="pokemon-teach-tm-dialog__tm-list"
        >
          <AppChoiceCard
            v-for="tm in visibleTms"
            :key="tm.id"
            :data-test="`pokemon-teach-tm-dialog__tm-${tm.id}-radio`"
            :value="tm.id"
            :disabled="tm.isKnown || tm.isLevelTooLow"
          >
            <span class="flex min-w-0 flex-col gap-1">
              <span class="text-sm font-medium">{{ tm.tmName }}</span>
              <span class="flex flex-wrap items-center gap-1.5">
                <PokemonTypeBadges :types="[tm.type]" />
                <span class="text-xs text-muted-foreground tabular-nums">
                  {{ describeTm(tm) }}
                </span>
              </span>
            </span>
          </AppChoiceCard>
        </RadioGroup>
        <AppEmptyState
          v-else
          title="No TMs match your search"
          description="Try another name or number, or pick another type."
          data-test="pokemon-teach-tm-dialog__no-match-empty-state"
          :icon="IconSearch"
        />
      </template>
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
          v-if="selectedTm"
          type="button"
          data-test="pokemon-teach-tm-dialog__teach-button"
          :loading="teach.isRunning"
          @click="teach.run(selectedTm)"
        >
          Teach {{ selectedTm.name }}
        </AppButton>
      </DialogFooter>
    </DialogScrollContent>
  </Dialog>
</template>

<script setup lang="ts">
import { IconDisc, IconSearch } from '@tabler/icons-vue';
import { computed, ref } from 'vue';
import { toast } from 'vue-sonner';
import AppEmptyState from '@/shared/components/content/AppEmptyState.vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import AppFilterChipGroup from '@/shared/components/list/AppFilterChipGroup.vue';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { apiPost } from '@/shared/lib/api';
import type { PokemonType } from '@/shared/lib/labels';
import { usePokemonAction } from '../../composables/usePokemonAction';
import { TRADE_HOLD_REASON } from '../../lib/trade-hold';
import { toPresentTypeOptions } from '../../lib/type-options';
import type { OwnedTm, PokemonDetails } from '../../types/pokemon-details';
import PokemonBlockedButton from './PokemonBlockedButton.vue';

const props = defineProps<{
  pokemon: PokemonDetails;
}>();

const isOpen = ref(false);
const search = ref('');
const selectedType = ref<PokemonType | null>(null);
const selectedTmId = ref<string>();

const selectedTm = computed(() =>
  props.pokemon.tms.find(({ id }) => id === selectedTmId.value),
);

const typeOptions = computed(() => toPresentTypeOptions(props.pokemon.tms));

const visibleTms = computed(() => {
  const searchTerm = search.value.trim().toLowerCase();

  return props.pokemon.tms.filter(
    ({ tmName, type }) =>
      tmName.toLowerCase().includes(searchTerm) &&
      (selectedType.value === null || type === selectedType.value),
  );
});

const teach = usePokemonAction({
  send: ({ id }: OwnedTm) =>
    apiPost<void>(`/box/${props.pokemon.id}/teach-tm`, { moveId: id }),
  onSuccess: (_, { name }) => {
    isOpen.value = false;

    toast.success('Move learned', {
      description: `${props.pokemon.name} learned ${name}.`,
    });
  },
});

function describeTm({ isKnown, isLevelTooLow, power, quantity }: OwnedTm) {
  if (isKnown) return 'Already known';
  if (isLevelTooLow) return 'Needs level 100';

  return `${power === null ? 'Status' : `Power ${power}`} · you own ${quantity}`;
}

function resetDialog() {
  search.value = '';
  selectedType.value = null;
  selectedTmId.value = undefined;
}
</script>
