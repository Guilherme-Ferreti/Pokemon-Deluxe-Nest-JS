import { useApiData } from '@/shared/hooks/useApiData';
import type { Shop } from '../types/shop';

export const useShop = () => useApiData<Shop>('/shop');
