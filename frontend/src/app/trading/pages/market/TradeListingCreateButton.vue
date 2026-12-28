<template>
  <Button
    type="button"
    data-test="trade-listing-create-button"
    :disabled="!rules.data"
    @click="isPickerOpen = true"
  >
    <IconPlus />
    New listing
  </Button>
  <Dialog v-model:open="isPickerOpen">
    <DialogContent
      class="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
      data-test="trade-listing-picker-dialog"
    >
      <DialogHeader>
        <DialogTitle>New listing · choose a Pokémon</DialogTitle>
        <DialogDescription>
          Step 1 of 2. Locked Pokémon and Pokémon already in a trade can't be
          listed.
        </DialogDescription>
      </DialogHeader>
      <TradeablePokemonPicker @select="openDetails" />
      <DialogFooter>
        <DialogClose as-child>
          <Button
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        </DialogClose>
      </DialogFooter>
    </DialogContent>
  </Dialog>
  <TradeListingDetailsDialog
    v-if="pickedPokemon && rules.data"
    v-model:open="isDetailsOpen"
    has-back-step
    :pokemon="pickedPokemon"
    :rules="rules.data"
    @back="backToPicker"
    @listed="$emit('listed')"
  />
</template>

<script setup lang="ts">
import { IconPlus } from '@tabler/icons-vue';
import { ref, shallowRef } from 'vue';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import TradeablePokemonPicker from '../../components/TradeablePokemonPicker.vue';
import TradeListingDetailsDialog from '../../components/TradeListingDetailsDialog.vue';
import { useTradingRules } from '../../composables/useTradingRules';
import type { TradeablePokemon } from '../../types/trade';

defineEmits<{
  listed: [];
}>();

const rules = useTradingRules();

const isPickerOpen = ref(false);
const isDetailsOpen = ref(false);
const pickedPokemon = shallowRef<TradeablePokemon>();

function openDetails(pokemon: TradeablePokemon) {
  pickedPokemon.value = pokemon;
  isPickerOpen.value = false;
  isDetailsOpen.value = true;
}

function backToPicker() {
  isDetailsOpen.value = false;
  isPickerOpen.value = true;
}
</script>
