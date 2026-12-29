import { AppButton } from '@/shared/components/form/AppButton';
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
import { useCancelListing } from '../../hooks/useCancelListing';
import type { TradeListing } from '../../types/trade';

type TradeListingCancelDialogProps = {
  listing: TradeListing;
};

export function TradeListingCancelDialog({
  listing,
}: TradeListingCancelDialogProps) {
  const cancelling = useCancelListing(listing);

  const offersText =
    listing.pendingOfferCount === 1
      ? 'offer'
      : `${listing.pendingOfferCount} offers`;

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          className="border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive"
          type="button"
          variant="outline"
          data-test="trade-listing-cancel-dialog__open-button"
        >
          Cancel listing
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="trade-listing-cancel-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this listing?</AlertDialogTitle>
          <AlertDialogDescription>
            The {formatMoney(listing.fee)} fee isn't refunded.{' '}
            {listing.pendingOfferCount > 0 && (
              <>The {offersText} will be declined and returned, and</>
            )}{' '}
            {listing.pokemon.name} goes back to your Box.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={cancelling.isRunning}>
            Keep listing
          </AlertDialogCancel>
          <AppButton
            type="button"
            variant="destructive"
            data-test="trade-listing-cancel-dialog__cancel-button"
            loading={cancelling.isRunning}
            onClick={cancelling.run}
          >
            Cancel listing
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
