<template>
  <Tabs
    default-value="pokemon"
    class="gap-3"
    :unmount-on-hide="false"
  >
    <TabsList>
      <TabsTrigger
        value="pokemon"
        data-test="trade-offer-form__pokemon-tab"
      >
        Pokémon
      </TabsTrigger>
      <TabsTrigger
        value="items"
        data-test="trade-offer-form__items-tab"
      >
        Items
      </TabsTrigger>
    </TabsList>
    <TabsContent value="pokemon">
      <TradeablePokemonPicker
        :selected-ids="form.pokemonIds"
        :is-limit-reached="form.isPokemonLimitReached"
        @select="form.togglePokemon"
      />
    </TabsContent>
    <TabsContent value="items">
      <TradeOfferItemPicker :form="form" />
    </TabsContent>
  </Tabs>
  <div
    class="flex flex-col gap-1 rounded-lg bg-muted p-3 text-sm"
    data-test="trade-offer-form__summary"
  >
    <strong>Your offer</strong>
    <span
      v-if="form.isEmpty"
      class="text-muted-foreground"
    >
      Pick at least one Pokémon or item.
    </span>
    <span v-else>{{ summary }}</span>
  </div>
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
      data-test="trade-offer-form__send-button"
      :disabled="form.isEmpty"
      :loading="form.isSubmitting"
      @click="form.submit"
    >
      Send offer
    </AppButton>
  </DialogFooter>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Button } from '@/shared/components/ui/button';
import { DialogClose, DialogFooter } from '@/shared/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import TradeablePokemonPicker from '../../components/TradeablePokemonPicker.vue';
import { useMakeOfferForm } from '../../composables/useMakeOfferForm';
import { describeItem, describePokemon } from '../../lib/offer';
import type { TradeListing, TradingRules } from '../../types/trade';
import TradeOfferItemPicker from './TradeOfferItemPicker.vue';

const props = defineProps<{
  listing: TradeListing;
  rules: TradingRules;
}>();

const form = useMakeOfferForm(
  () => props.listing,
  () => props.rules,
);

const summary = computed(() =>
  [...form.pokemon.map(describePokemon), ...form.items.map(describeItem)].join(
    ' · ',
  ),
);
</script>
