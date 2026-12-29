import type { ReactNode } from 'react';
import { Card } from '@/shared/components/ui/card';

type ShopItemsListProps = {
  children?: ReactNode;
};

export function ShopItemsList({ children }: ShopItemsListProps) {
  return (
    <Card className="py-0">
      <ul
        className="divide-y"
        data-test="shop-items-list"
      >
        {children}
      </ul>
    </Card>
  );
}
