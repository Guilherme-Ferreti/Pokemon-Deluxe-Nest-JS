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
import { TradeOfferForm } from './TradeOfferForm';

type TradeOfferDialogProps = {
  listing: TradeListing;
  rules: TradingRules;
};

export function TradeOfferDialog({ listing, rules }: TradeOfferDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          type="button"
          data-test="trade-offer-dialog__open-button"
        >
          Make an offer
        </Button>
      </DialogTrigger>
      <DialogContent
        className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"
        data-test="trade-offer-dialog"
      >
        <DialogHeader>
          <DialogTitle>Make an offer for {listing.pokemon.name}</DialogTitle>
          <DialogDescription className="wrap-anywhere">
            {listing.lookingFor ? (
              <>
                {listing.sellerName} is looking for: {listing.lookingFor}.
              </>
            ) : null}{' '}
            Up to {rules.maxOfferPokemon} Pokémon and {rules.maxOfferItems}{' '}
            different items. They're set aside until the offer ends.
          </DialogDescription>
        </DialogHeader>
        <TradeOfferForm
          listing={listing}
          rules={rules}
        />
      </DialogContent>
    </Dialog>
  );
}
