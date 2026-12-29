import { IconArrowsExchange } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import { formatTimeLeft } from '@/shared/lib/time';
import { cn } from '@/shared/lib/utils';
import { TradeStatusBadge } from '../../components/TradeStatusBadge';
import type { OpenListing } from '../../types/trade';

type MyListingListProps = {
  listings: OpenListing[];
};

function expiryText({ expiresAt }: OpenListing) {
  const timeLeft = formatTimeLeft(expiresAt);

  return timeLeft ? `expires in ${timeLeft}` : 'expiring now';
}

function offerCountText({ pendingOfferCount }: OpenListing) {
  if (pendingOfferCount === 0) return 'No offers yet';

  return pendingOfferCount === 1 ? '1 offer' : `${pendingOfferCount} offers`;
}

export function MyListingList({ listings }: MyListingListProps) {
  return listings.length > 0 ? (
    <Card className="gap-0 py-0">
      <ul
        className="flex flex-col divide-y"
        data-test="my-listing-list"
      >
        {listings.map((listing) => (
          <li key={listing.id}>
            <Link
              className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
              to={routes.tradeListing(listing.id)}
              data-test={`my-listing-list__listing-${listing.id}-link`}
            >
              <SpeciesPortrait
                className="size-10 shrink-0"
                url={listing.pokemon.portrait}
                name={listing.pokemon.name}
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <strong className="text-sm">{listing.pokemon.name}</strong>
                <span className="text-xs text-muted-foreground tabular-nums">
                  Lv {listing.pokemon.level} · +{listing.pokemon.boost} ·{' '}
                  {expiryText(listing)}
                </span>
              </span>
              <Badge
                className={cn(
                  'tabular-nums',
                  listing.pendingOfferCount > 0 &&
                    'border-yellow-300 bg-yellow-100 text-yellow-800 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
                )}
                variant="outline"
                data-test={`my-listing-list__listing-${listing.id}-offer-count`}
              >
                {offerCountText(listing)}
              </Badge>
              <TradeStatusBadge status="open" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  ) : (
    <AppEmptyState
      title="No listings yet"
      description="List a Pokémon on the trade market and other players can make offers for it."
      data-test="my-listing-list__empty-state"
      icon={IconArrowsExchange}
    >
      <Button asChild>
        <Link to={routes.trading()}>Go to the trade market</Link>
      </Button>
    </AppEmptyState>
  );
}
