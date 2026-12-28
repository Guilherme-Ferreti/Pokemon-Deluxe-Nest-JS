import { inject, provide, type InjectionKey } from 'vue';
import { useRoute } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import type { TradeListing } from '../types/trade';

const reloadKey: InjectionKey<() => Promise<void>> = Symbol('reload-listing');

/** Loads the listing of the page, and lets the components in it reload it. */
export function useTradeListing() {
  const route = useRoute();

  const listing = useApiData<TradeListing>(
    () =>
      `/trading/listings/${encodeURIComponent(String(route.params.listingId))}`,
  );

  provide(reloadKey, listing.reload);

  return listing;
}

export function useReloadListing() {
  const reload = inject(reloadKey);

  if (!reload) throw new Error('The listing is loaded by its page.');

  return reload;
}
