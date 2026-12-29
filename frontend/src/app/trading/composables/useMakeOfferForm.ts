import { computed, reactive, ref, shallowRef, toRef } from 'vue';
import { toast } from 'vue-sonner';
import { useApiData } from '@/shared/composables/useApiData';
import { useForm } from '@/shared/composables/useForm';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type {
  TradeablePokemon,
  TradedItem,
  TradeListing,
  TradingRules,
} from '../types/trade';
import { useReloadListing } from './useTradeListing';

export function useMakeOfferForm(
  listing: () => TradeListing,
  rules: () => TradingRules,
) {
  const reloadListing = useReloadListing();
  const ownedItems = useApiData<TradedItem[]>(() => '/trading/tradeable-items');
  const pokemon = shallowRef<TradeablePokemon[]>([]);
  const quantities = ref<Record<string, number>>({});

  const quantityOf = ({ itemId }: TradedItem) => quantities.value[itemId] ?? 0;

  const items = computed(() =>
    (ownedItems.data ?? [])
      .map((item) => ({ ...item, quantity: quantityOf(item) }))
      .filter(({ quantity }) => quantity > 0),
  );

  const pokemonIds = computed(() => pokemon.value.map(({ id }) => id));
  const isEmpty = computed(
    () => pokemon.value.length + items.value.length === 0,
  );
  const isPokemonLimitReached = computed(
    () => pokemon.value.length >= rules().maxOfferPokemon,
  );
  const isItemLimitReached = computed(
    () => items.value.length >= rules().maxOfferItems,
  );

  function togglePokemon(toggled: TradeablePokemon) {
    pokemon.value = pokemonIds.value.includes(toggled.id)
      ? pokemon.value.filter(({ id }) => id !== toggled.id)
      : [...pokemon.value, toggled];
  }

  function setQuantity({ itemId }: TradedItem, quantity: number) {
    quantities.value[itemId] = quantity;
  }

  async function sendOffer() {
    try {
      await apiPost(`/trading/listings/${listing().id}/offers`, {
        pokemonIds: pokemonIds.value,
        items: items.value.map(({ itemType, itemId, quantity }) => ({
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

  const form = useForm({
    initialValues: {},
    submit: sendOffer,
    onSuccess: () => {
      toast.success('Offer sent', {
        description: `${listing().sellerUsername} will see your offer.`,
      });

      return reloadListing();
    },
  });

  return reactive({
    ownedItems: toRef(ownedItems, 'data'),
    hasFailedToLoadItems: toRef(ownedItems, 'hasFailed'),
    reloadItems: ownedItems.reload,
    pokemon,
    pokemonIds,
    items,
    isEmpty,
    isPokemonLimitReached,
    isItemLimitReached,
    isSubmitting: toRef(form, 'isSubmitting'),
    quantityOf,
    setQuantity,
    togglePokemon,
    submit: form.submit,
  });
}
