import { Link } from 'react-router';
import { PlayerNameLink } from '@/shared/components/game/PlayerNameLink';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import { formatTimeLeft } from '@/shared/lib/time';
import type { MarketListing } from '../types/trade';
import { TradedPokemonDialog } from './TradedPokemonDialog';

type MarketListingCardProps = {
  listing: MarketListing;
  hideSeller?: boolean;
};

export function MarketListingCard({
  listing,
  hideSeller,
}: MarketListingCardProps) {
  const testId = `market-listing-${listing.id}-card`;

  const timeLeft = formatTimeLeft(listing.expiresAt);

  const listingRoute = routes.tradeListing(listing.id);

  return (
    <Card
      className="h-full items-center gap-2 p-4 text-center"
      data-test={testId}
    >
      <SpeciesSprite
        className="size-20"
        url={listing.pokemon.frontSprite}
        name={listing.pokemon.name}
      />
      <p
        className="font-semibold text-foreground"
        data-test={`${testId}__name`}
      >
        <Link
          className="hover:underline"
          to={listingRoute}
        >
          <PokemonDisplayName
            name={listing.pokemon.name}
            gender={listing.pokemon.gender}
          />
        </Link>
      </p>
      <div className="flex flex-wrap justify-center gap-1">
        <Badge
          className="tabular-nums"
          variant="secondary"
        >
          Lv {listing.pokemon.level}
        </Badge>
        <Badge
          className="tabular-nums"
          variant="secondary"
        >
          +{listing.pokemon.boost}
        </Badge>
      </div>
      <PokemonTypeBadges
        className="justify-center"
        types={listing.pokemon.types}
      />
      {!hideSeller && (
        <span className="text-xs text-muted-foreground">
          by{' '}
          <PlayerNameLink
            id={listing.sellerId}
            name={listing.sellerName}
          />
        </span>
      )}
      <div
        className="flex w-full justify-between text-xs text-muted-foreground"
        data-test={`${testId}__meta`}
      >
        <span className="tabular-nums">
          {listing.pendingOfferCount}{' '}
          {listing.pendingOfferCount === 1 ? 'offer' : 'offers'}
        </span>
        <span>{timeLeft ? `${timeLeft} left` : 'Expiring now'}</span>
      </div>
      <div className="mt-auto grid w-full grid-cols-2 gap-2">
        <TradedPokemonDialog pokemon={listing.pokemon}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-test={`${testId}__details-button`}
          >
            Details
          </Button>
        </TradedPokemonDialog>
        <Button
          variant="outline"
          size="sm"
          asChild
        >
          <Link
            to={listingRoute}
            data-test={`${testId}__view-link`}
          >
            View
          </Link>
        </Button>
      </div>
    </Card>
  );
}
