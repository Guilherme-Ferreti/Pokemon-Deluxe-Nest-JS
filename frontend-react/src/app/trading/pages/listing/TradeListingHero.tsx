import { PlayerNameLink } from '@/shared/components/game/PlayerNameLink';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatDate, formatTimeLeft } from '@/shared/lib/time';
import { TradeStatusBadge } from '../../components/TradeStatusBadge';
import { TradedMoveChip } from '../../components/TradedMoveChip';
import { TradedPokemonDialog } from '../../components/TradedPokemonDialog';
import { useTradingRules } from '../../hooks/useTradingRules';
import type { TradeListing } from '../../types/trade';
import { TradeListingCancelDialog } from './TradeListingCancelDialog';
import { TradeOfferDialog } from './TradeOfferDialog';

type TradeListingHeroProps = {
  listing: TradeListing;
};

export function TradeListingHero({ listing }: TradeListingHeroProps) {
  const rules = useTradingRules();

  const pokemon = listing.pokemon;

  const timeLeft = formatTimeLeft(listing.expiresAt);

  return (
    <Card
      className="flex-col gap-6 p-6 sm:flex-row"
      data-test="trade-listing-hero"
    >
      <SpeciesSprite
        className="size-32 shrink-0 self-center sm:self-start"
        url={pokemon.frontSprite}
        name={pokemon.name}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h1
            className="text-2xl font-bold text-foreground"
            data-test="trade-listing-hero__name"
          >
            <PokemonDisplayName
              name={pokemon.name}
              gender={pokemon.gender}
            />
          </h1>
          <TradeStatusBadge
            data-test="trade-listing-hero__status"
            status={listing.status}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge
            className="tabular-nums"
            variant="secondary"
          >
            Lv {pokemon.level}
          </Badge>
          <Badge
            className="tabular-nums"
            variant="secondary"
          >
            Boost +{pokemon.boost}
          </Badge>
          <PokemonTypeBadges types={pokemon.types} />
        </div>
        {pokemon.activeMoves.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {pokemon.activeMoves.map((move) => (
              <TradedMoveChip
                key={move.id}
                move={move}
              />
            ))}
          </ul>
        )}
        {listing.lookingFor ? (
          <blockquote
            className="border-l-2 pl-3 text-sm wrap-anywhere"
            data-test="trade-listing-hero__looking-for"
          >
            <span className="block text-xs text-muted-foreground">
              Looking for
            </span>{' '}
            {listing.lookingFor}
          </blockquote>
        ) : null}
        <p
          className="text-sm text-muted-foreground"
          data-test="trade-listing-hero__meta"
        >
          Listed by{' '}
          <PlayerNameLink
            id={listing.sellerId}
            data-test="trade-listing-hero__seller-link"
            name={listing.sellerName}
          />{' '}
          {listing.status === 'open' ? (
            <>· {timeLeft ? `Expires in ${timeLeft}` : 'Expiring now'}</>
          ) : listing.tradedTo && listing.tradedAt ? (
            <>
              · Traded to{' '}
              {listing.tradedToId ? (
                <PlayerNameLink
                  id={listing.tradedToId}
                  name={listing.tradedTo}
                />
              ) : null}{' '}
              on {formatDate(listing.tradedAt)}
            </>
          ) : null}
        </p>
        <div className="flex flex-wrap gap-2">
          <TradedPokemonDialog pokemon={pokemon}>
            <Button
              type="button"
              variant="ghost"
              data-test="trade-listing-hero__details-button"
            >
              All details
            </Button>
          </TradedPokemonDialog>
          {listing.canMakeOffer && rules.data ? (
            <TradeOfferDialog
              listing={listing}
              rules={rules.data}
            />
          ) : null}
          {listing.isSeller && listing.status === 'open' && timeLeft ? (
            <TradeListingCancelDialog listing={listing} />
          ) : null}
        </div>
      </div>
    </Card>
  );
}
