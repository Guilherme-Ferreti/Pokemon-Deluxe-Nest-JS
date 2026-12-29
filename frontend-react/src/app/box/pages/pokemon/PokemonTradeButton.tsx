import { IconArrowsExchange } from '@tabler/icons-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { TradeListingDetailsDialog } from '@/app/trading/components/TradeListingDetailsDialog';
import { useTradingRules } from '@/app/trading/hooks/useTradingRules';
import { Button } from '@/shared/components/ui/button';
import { routes } from '@/shared/lib/routes';
import { TOWER_RUN_REASON, TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import { PokemonBlockedButton } from './PokemonBlockedButton';

type PokemonTradeButtonProps = {
  pokemon: PokemonDetails;
};

export function PokemonTradeButton({ pokemon }: PokemonTradeButtonProps) {
  const navigate = useNavigate();

  const rules = useTradingRules();

  const [isOpen, setIsOpen] = useState(false);

  const pokemonToList = {
    ...pokemon,
    types: pokemon.species.types,
  };

  function getBlockedReason() {
    if (pokemon.isLocked) return 'Unlock it first';
    if (pokemon.isOnTradeHold) return TRADE_HOLD_REASON;
    if (pokemon.isInTowerRun) return TOWER_RUN_REASON;

    return pokemon.isLastInParty
      ? 'Your party needs at least one Pokémon'
      : null;
  }

  const blockedReason = getBlockedReason();

  return pokemon.openListingId ? (
    <Button
      variant="outline"
      asChild
    >
      <Link
        data-test="pokemon-trade-button__view-listing-link"
        to={routes.tradeListing(pokemon.openListingId)}
      >
        <IconArrowsExchange /> View listing
      </Link>
    </Button>
  ) : blockedReason ? (
    <PokemonBlockedButton
      data-test="pokemon-trade-button"
      reason={blockedReason}
    >
      <IconArrowsExchange /> Trade
    </PokemonBlockedButton>
  ) : (
    <>
      <Button
        type="button"
        variant="outline"
        data-test="pokemon-trade-button"
        disabled={!rules.data}
        onClick={() => setIsOpen(true)}
      >
        <IconArrowsExchange /> Trade
      </Button>
      {rules.data ? (
        <TradeListingDetailsDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          pokemon={pokemonToList}
          rules={rules.data}
          onListed={() => navigate(routes.trading())}
        />
      ) : null}
    </>
  );
}
