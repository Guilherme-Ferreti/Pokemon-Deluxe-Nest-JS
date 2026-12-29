import type { TradeListing } from '../../types/trade';
import { TradeOfferCard } from './TradeOfferCard';

type TradeOfferListProps = {
  listing: TradeListing;
};

export function TradeOfferList({ listing }: TradeOfferListProps) {
  function getTitle() {
    const { isSeller, offers } = listing;

    if (isSeller) return `Offers · ${offers.length}`;

    return offers.some(({ isOwn }) => isOwn) ? 'Your offer' : 'Accepted offer';
  }

  const title = getTitle();

  return (
    (listing.offers.length > 0 || listing.isSeller) && (
      <section
        className="flex flex-col gap-3"
        data-test="trade-offer-list"
      >
        <h2 className="text-base font-semibold">{title}</h2>
        {listing.offers.length > 0 ? (
          <ul className="flex flex-col gap-3">
            {listing.offers.map((offer) => (
              <li key={offer.id}>
                <TradeOfferCard
                  listing={listing}
                  offer={offer}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p
            className="text-sm text-muted-foreground"
            data-test="trade-offer-list__empty-state"
          >
            {listing.status === 'open'
              ? 'No offers yet. Players can make one while the listing is open.'
              : 'This listing ended without a trade.'}
          </p>
        )}
      </section>
    )
  );
}
