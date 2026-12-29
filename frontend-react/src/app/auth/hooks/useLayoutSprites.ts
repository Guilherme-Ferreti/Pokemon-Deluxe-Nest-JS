import { createSharedDataHook } from '@/shared/lib/shared-data';

export const useLayoutSprites = createSharedDataHook<string[]>(
  '/auth/layout-sprites',
);
