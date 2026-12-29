import type { OwnedItem } from '../types/inventory';

export const isXpShare = (item: OwnedItem) => item.slug === 'xp-share';
