import type { ReactNode } from 'react';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import type { BuyableItem } from '../../types/shop';
import { ShopItemBuyForm } from './ShopItemBuyForm';

type ShopItemRowProps = {
  item: BuyableItem;
  maxStack: number;
  confirmPurchaseOver: number;
  onRefresh: () => void;
  children?: ReactNode;
};

export function ShopItemRow({
  item,
  maxStack,
  confirmPurchaseOver,
  onRefresh,
  children,
}: ShopItemRowProps) {
  return (
    <li
      className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3"
      data-test={`shop-item-${item.slug}-row`}
    >
      <div className="flex min-w-0 flex-[1_1_16rem] items-center gap-3">
        <ItemSprite
          className="shrink-0"
          name={item.name}
          url={item.sprite}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-semibold">{item.name}</span>
          <div className="text-sm text-muted-foreground">{children}</div>
        </div>
      </div>
      <div className="ml-auto flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <span className="text-xs text-muted-foreground">
          You own: {item.ownedQuantity}
        </span>
        <ShopItemBuyForm
          item={item}
          maxStack={maxStack}
          confirmPurchaseOver={confirmPurchaseOver}
          onRefresh={() => onRefresh()}
        />
      </div>
    </li>
  );
}
