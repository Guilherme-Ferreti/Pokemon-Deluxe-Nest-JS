import { useState } from 'react';
import { toast } from 'sonner';
import { useApiData } from '@/shared/hooks/useApiData';
import { useForm } from '@/shared/hooks/useForm';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type {
  TradeablePokemon,
  TradedItem,
  TradeListing,
  TradingRules,
} from '../types/trade';
import { useReloadListing } from './useReloadListing';

export function useMakeOfferForm(listing: TradeListing, rules: TradingRules) {
  const reloadListing = useReloadListing();
  const ownedItems = useApiData<TradedItem[]>('/trading/tradeable-items');
  const [pokemon, setPokemon] = useState<TradeablePokemon[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const quantityOf = ({ itemId }: TradedItem) => quantities[itemId] ?? 0;

  const items = (ownedItems.data ?? [])
    .map((item) => ({ ...item, quantity: quantityOf(item) }))
    .filter(({ quantity }) => quantity > 0);

  const pokemonIds = pokemon.map(({ id }) => id);

  function togglePokemon(toggled: TradeablePokemon) {
    setPokemon(
      pokemonIds.includes(toggled.id)
        ? pokemon.filter(({ id }) => id !== toggled.id)
        : [...pokemon, toggled],
    );
  }

  function setQuantity({ itemId }: TradedItem, quantity: number) {
    setQuantities((current) => ({ ...current, [itemId]: quantity }));
  }

  async function sendOffer() {
    try {
      await apiPost(`/trading/listings/${listing.id}/offers`, {
        pokemonIds,
        items: items.map(({ itemType, itemId, quantity }) => ({
          itemType,
          itemId,
          quantity,
        })),
      });
    } catch (error) {
      if (error instanceof ApiConflictError) await reloadListing();

      throw error;
    }
  }

  const { isSubmitting, submit } = useForm({
    initialValues: {},
    submit: sendOffer,
    onSuccess: () => {
      toast.success('Offer sent', {
        description: `${listing.sellerName} will see your offer.`,
      });

      return reloadListing();
    },
  });

  return {
    ownedItems: ownedItems.data,
    hasFailedToLoadItems: ownedItems.hasFailed,
    reloadItems: ownedItems.reload,
    pokemon,
    pokemonIds,
    items,
    isEmpty: pokemon.length + items.length === 0,
    isPokemonLimitReached: pokemon.length >= rules.maxOfferPokemon,
    isItemLimitReached: items.length >= rules.maxOfferItems,
    isSubmitting,
    quantityOf,
    setQuantity,
    togglePokemon,
    submit,
  };
}
