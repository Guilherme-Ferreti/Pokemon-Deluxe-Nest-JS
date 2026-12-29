import { IconArrowsExchange } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import { TradeStatusBadge } from '../../components/TradeStatusBadge';
import { describeOffered } from '../../lib/offer';
import type { PendingOffer } from '../../types/trade';

type MyOfferListProps = {
  offers: PendingOffer[];
};

export function MyOfferList({ offers }: MyOfferListProps) {
  return offers.length > 0 ? (
    <Card className="gap-0 py-0">
      <ul
        className="flex flex-col divide-y"
        data-test="my-offer-list"
      >
        {offers.map((offer) => (
          <li key={offer.id}>
            <Link
              className="flex flex-wrap items-center gap-3 px-4 py-3 transition-colors hover:bg-muted"
              to={routes.tradeListing(offer.listingId)}
              data-test={`my-offer-list__offer-${offer.id}-link`}
            >
              <SpeciesPortrait
                className="size-10 shrink-0"
                url={offer.pokemon.portrait}
                name={offer.pokemon.name}
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <strong className="text-sm">For {offer.pokemon.name}</strong>
                <span className="text-xs text-muted-foreground">
                  by {offer.sellerName} · you offered{' '}
                  {describeOffered(offer.offered)}
                </span>
              </span>
              <TradeStatusBadge status="pending" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  ) : (
    <AppEmptyState
      title="No offers yet"
      description="Find a Pokémon on the trade market and make an offer for it."
      data-test="my-offer-list__empty-state"
      icon={IconArrowsExchange}
    >
      <Button
        variant="outline"
        asChild
      >
        <Link to={routes.trading()}>Go to the trade market</Link>
      </Button>
    </AppEmptyState>
  );
}
