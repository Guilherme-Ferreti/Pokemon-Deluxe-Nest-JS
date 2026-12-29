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
import { useAcceptOffer } from '../../hooks/useAcceptOffer';
import { describeItem, describePokemon } from '../../lib/offer';
import type { TradeListing, TradeOffer } from '../../types/trade';

type TradeOfferAcceptDialogProps = {
  listing: TradeListing;
  offer: TradeOffer;
};

export function TradeOfferAcceptDialog({
  listing,
  offer,
}: TradeOfferAcceptDialogProps) {
  const accepting = useAcceptOffer(listing, offer);

  const otherOfferCount = listing.pendingOfferCount - 1;

  const receivedText = [
    ...offer.pokemon.map(describePokemon),
    ...offer.items.map(describeItem),
  ].join(', ');

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          data-test={`trade-offer-${offer.id}-card__accept-button`}
        >
          Accept
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent data-test="trade-offer-accept-dialog">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Trade {listing.pokemon.name} to {offer.offererName}?
          </AlertDialogTitle>
          <AlertDialogDescription className="flex flex-col gap-2">
            <span className="text-foreground">
              You get <strong>{receivedText}</strong>.
            </span>
            <span>
              {otherOfferCount > 0 && (
                <>
                  The other{' '}
                  {otherOfferCount === 1
                    ? 'offer'
                    : `${otherOfferCount} offers`}{' '}
                  will be declined and returned.
                </>
              )}{' '}
              This can't be undone.
            </span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={accepting.isRunning}>
            Not now
          </AlertDialogCancel>
          <AppButton
            type="button"
            data-test="trade-offer-accept-dialog__trade-button"
            loading={accepting.isRunning}
            onClick={accepting.run}
          >
            Trade
          </AppButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
