import { MarketListingCard } from '@/app/trading/components/MarketListingCard';
import type { MarketListing } from '@/app/trading/types/trade';
import { Card } from '@/shared/components/ui/card';

type PlayerListingGridProps = {
  listings: MarketListing[];
};

export function PlayerListingGrid({ listings }: PlayerListingGridProps) {
  return (
    <section
      className="flex flex-col gap-2"
      data-test="player-listing-grid"
    >
      <h2 className="text-base font-semibold">Active trade listings</h2>
      {listings.length > 0 ? (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4">
          {listings.map((listing) => (
            <li key={listing.id}>
              <MarketListingCard
                hideSeller
                listing={listing}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card className="p-4">
          <p
            className="text-sm text-muted-foreground"
            data-test="player-listing-grid__empty-state"
          >
            No active listings.
          </p>
        </Card>
      )}
    </section>
  );
}
