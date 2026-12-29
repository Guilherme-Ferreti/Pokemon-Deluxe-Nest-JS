import { IconBackpack } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { routes } from '@/shared/lib/routes';
import type { OwnedItem } from '../../types/inventory';
import { InventoryItemTile } from './InventoryItemTile';

type InventoryItemsGridProps = {
  items: OwnedItem[];
  emptyTitle: string;
  emptyDescription: string;
  shopTab?: string;
  isXpShareEnabled?: boolean;
  onSelect: (item: OwnedItem) => void;
};

export function InventoryItemsGrid({
  items,
  emptyTitle,
  emptyDescription,
  shopTab,
  isXpShareEnabled,
  onSelect,
}: InventoryItemsGridProps) {
  return items.length > 0 ? (
    <ul
      className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-4"
      data-test="inventory-items-grid"
    >
      {items.map((item) => (
        <li key={item.id}>
          <InventoryItemTile
            item={item}
            isXpShareEnabled={isXpShareEnabled}
            onClick={() => onSelect(item)}
          />
        </li>
      ))}
    </ul>
  ) : (
    <Card>
      <AppEmptyState
        data-test="inventory-items-grid__empty-state"
        icon={IconBackpack}
        title={emptyTitle}
        description={emptyDescription}
      >
        {shopTab ? (
          <Button asChild>
            <Link
              data-test="inventory-items-grid__shop-link"
              to={routes.shop({ tab: shopTab })}
            >
              Go to the Shop
            </Link>
          </Button>
        ) : null}
      </AppEmptyState>
    </Card>
  );
}
