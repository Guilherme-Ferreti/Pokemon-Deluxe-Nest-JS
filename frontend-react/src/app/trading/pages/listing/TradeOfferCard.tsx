import { AppButton } from '@/shared/components/form/AppButton';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { PlayerNameLink } from '@/shared/components/game/PlayerNameLink';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { formatTimeAgo } from '@/shared/lib/time';
import { TradeStatusBadge } from '../../components/TradeStatusBadge';
import { TradedPokemonDialog } from '../../components/TradedPokemonDialog';
import { useDeclineOffer } from '../../hooks/useDeclineOffer';
import { useWithdrawOffer } from '../../hooks/useWithdrawOffer';
import type { TradeListing, TradeOffer } from '../../types/trade';
import { TradeOfferAcceptDialog } from './TradeOfferAcceptDialog';

type TradeOfferCardProps = {
  listing: TradeListing;
  offer: TradeOffer;
};

export function TradeOfferCard({ listing, offer }: TradeOfferCardProps) {
  const testId = `trade-offer-${offer.id}-card`;

  const declining = useDeclineOffer(offer);

  const withdrawing = useWithdrawOffer(offer);

  return (
    <Card
      className="gap-3 p-4"
      data-test={testId}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm">
          <PlayerNameLink
            id={offer.offererId}
            name={offer.offererName}
          />{' '}
          <span className="text-muted-foreground">
            · {formatTimeAgo(offer.createdAt)}
          </span>
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {listing.isSeller && listing.status === 'open' ? (
            <>
              <AppButton
                type="button"
                variant="ghost"
                loading={declining.isRunning}
                data-test={`${testId}__decline-button`}
                onClick={declining.run}
              >
                Decline
              </AppButton>
              <TradeOfferAcceptDialog
                listing={listing}
                offer={offer}
              />
            </>
          ) : (
            <TradeStatusBadge
              status={offer.status}
              data-test={`${testId}__status`}
            />
          )}
          {offer.isOwn && offer.status === 'pending' && (
            <AppButton
              type="button"
              variant="ghost"
              loading={withdrawing.isRunning}
              data-test={`${testId}__withdraw-button`}
              onClick={withdrawing.run}
            >
              Withdraw
            </AppButton>
          )}
        </div>
      </div>
      <ul className="flex flex-wrap gap-2">
        {offer.pokemon.map((pokemon) => (
          <li
            className="flex items-center gap-2 rounded-lg border p-2"
            key={pokemon.id}
          >
            <SpeciesPortrait
              className="size-10 shrink-0"
              url={pokemon.portrait}
              name={pokemon.name}
            />
            <span className="flex flex-col">
              <PokemonDisplayName
                className="text-sm font-semibold"
                name={pokemon.name}
                gender={pokemon.gender}
              />
              <span className="text-xs text-muted-foreground tabular-nums">
                Lv {pokemon.level} · +{pokemon.boost}
              </span>
            </span>
            <TradedPokemonDialog pokemon={pokemon}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                data-test={`${testId}__pokemon-${pokemon.id}-details-button`}
              >
                Details
              </Button>
            </TradedPokemonDialog>
          </li>
        ))}
        {offer.items.map((item) => (
          <li
            className="flex items-center gap-2 rounded-lg border p-2 text-sm"
            key={item.itemId}
            data-test={`${testId}__item`}
          >
            <ItemSprite
              url={item.sprite}
              name={item.name}
            />
            <span>
              <strong className="tabular-nums">x{item.quantity}</strong>{' '}
              {item.name}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
