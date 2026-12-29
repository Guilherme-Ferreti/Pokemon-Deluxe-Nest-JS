import { createSharedDataHook } from '@/shared/lib/shared-data';
import type { StarterRegion } from '../types/starter-region';

export const useStarterRegions =
  createSharedDataHook<StarterRegion[]>('/auth/starters');
