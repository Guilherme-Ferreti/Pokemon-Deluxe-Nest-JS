<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button
        type="button"
        variant="outline"
        class="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
        data-test="trade-listing-cancel-dialog__open-button"
      >
        Cancel listing
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent data-test="trade-listing-cancel-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>Cancel this listing?</AlertDialogTitle>
        <AlertDialogDescription>
          The {{ formatMoney(listing.fee) }} fee isn't refunded.
          <template v-if="listing.pendingOfferCount > 0">
            The {{ offersText }} will be declined and returned, and
          </template>
          {{ listing.pokemon.name }} goes back to your Box.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="cancelling.isRunning">
          Keep listing
        </AlertDialogCancel>
        <AppButton
          type="button"
          variant="destructive"
          data-test="trade-listing-cancel-dialog__cancel-button"
          :loading="cancelling.isRunning"
          @click="cancelling.run"
        >
          Cancel listing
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
import { formatMoney } from '@/shared/lib/utils';
import { useCancelListing } from '../../composables/useCancelListing';
import type { TradeListing } from '../../types/trade';

const props = defineProps<{
  listing: TradeListing;
}>();

const cancelling = useCancelListing(() => props.listing);

const offersText = computed(() =>
  props.listing.pendingOfferCount === 1
    ? 'offer'
    : `${props.listing.pendingOfferCount} offers`,
);
</script>
