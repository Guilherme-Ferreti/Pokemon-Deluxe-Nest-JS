import type { PokemonType } from '@/shared/lib/labels';

export type BuyableItem = {
  id: string;
  itemType: 'pokeball' | 'evolution-item' | 'tm';
  slug: string;
  name: string;
  sprite: string | null;
  price: number;
  ownedQuantity: number;
};

export type ShopItem = BuyableItem & { description: string };

export type ShopTm = BuyableItem & {
  type: PokemonType;
  power: number | null;
};

export type Shop = {
  pokeballs: ShopItem[];
  evolutionItems: ShopItem[];
  tms: ShopTm[];
  maxStack: number;
  confirmPurchaseOver: number;
};
