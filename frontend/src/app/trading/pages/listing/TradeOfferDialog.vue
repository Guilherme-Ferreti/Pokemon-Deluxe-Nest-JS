<template>
  <Dialog>
    <DialogTrigger as-child>
      <Button
        type="button"
        data-test="trade-offer-dialog__open-button"
      >
        Make an offer
      </Button>
    </DialogTrigger>
    <DialogContent
      class="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
      data-test="trade-offer-dialog"
    >
      <DialogHeader>
        <DialogTitle>Make an offer for {{ listing.pokemon.name }}</DialogTitle>
        <DialogDescription class="wrap-anywhere">
          <template v-if="listing.lookingFor">
            {{ listing.sellerUsername }} is looking for:
            {{ listing.lookingFor }}.
          </template>
          Up to {{ rules.maxOfferPokemon }} Pokémon and
          {{ rules.maxOfferItems }} different items. They're set aside until the
          offer ends.
        </DialogDescription>
      </DialogHeader>
      <TradeOfferForm
        :listing="listing"
        :rules="rules"
      />
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import type { TradeListing, TradingRules } from '../../types/trade';
import TradeOfferForm from './TradeOfferForm.vue';

defineProps<{
  listing: TradeListing;
  rules: TradingRules;
}>();
</script>
