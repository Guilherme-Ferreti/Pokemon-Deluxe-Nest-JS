<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button
        type="button"
        :data-test="`trade-offer-${offer.id}-card__accept-button`"
      >
        Accept
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent data-test="trade-offer-accept-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>
          Trade {{ listing.pokemon.name }} to {{ offer.offererUsername }}?
        </AlertDialogTitle>
        <AlertDialogDescription class="flex flex-col gap-2">
          <span class="text-foreground">
            You get <strong>{{ receivedText }}</strong>.
          </span>
          <span>
            <template v-if="otherOfferCount > 0">
              The other
              {{
                otherOfferCount === 1 ? 'offer' : `${otherOfferCount} offers`
              }}
              will be declined and returned.
            </template>
            This can't be undone.
          </span>
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="accepting.isRunning">
          Not now
        </AlertDialogCancel>
        <AppButton
          type="button"
          data-test="trade-offer-accept-dialog__trade-button"
          :loading="accepting.isRunning"
          @click="accepting.run"
        >
          Trade
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';
import { useAcceptOffer } from '../../composables/useAcceptOffer';
import { describeItem, describePokemon } from '../../lib/offer';
import type { TradeListing, TradeOffer } from '../../types/trade';

const props = defineProps<{
  listing: TradeListing;
  offer: TradeOffer;
}>();

const accepting = useAcceptOffer(
  () => props.listing,
  () => props.offer,
);

const otherOfferCount = computed(() => props.listing.pendingOfferCount - 1);

const receivedText = computed(() =>
  [
    ...props.offer.pokemon.map(describePokemon),
    ...props.offer.items.map(describeItem),
  ].join(', '),
);
</script>
