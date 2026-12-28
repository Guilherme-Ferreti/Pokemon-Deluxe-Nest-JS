import { useApiData } from '@/shared/composables/useApiData';
import type { Shop } from '../types/shop';

export function useShop() {
  return useApiData<Shop>(() => '/shop');
}
