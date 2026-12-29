import type { ComponentProps } from 'react';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';
import { isXpShare } from '../../lib/xp-share';
import type { OwnedItem } from '../../types/inventory';

type InventoryItemTileProps = ComponentProps<'button'> & {
  item: OwnedItem;
  isXpShareEnabled?: boolean;
};

export function InventoryItemTile({
  item,
  isXpShareEnabled,
  ...props
}: InventoryItemTileProps) {
  return (
    <button
      className="relative flex size-full cursor-pointer flex-col items-center gap-2 rounded-xl border bg-card px-3 pt-5 pb-4 text-center transition-colors hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
      type="button"
      data-test={`inventory-item-${item.slug}-tile`}
      {...props}
    >
      {isXpShare(item) ? (
        <Badge
          className={cn(
            'absolute top-2 right-2',
            isXpShareEnabled &&
              'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
          )}
          variant="secondary"
          data-test={`inventory-item-${item.slug}-tile__xp-share-indicator`}
        >
          {isXpShareEnabled ? 'On' : 'Off'}
        </Badge>
      ) : (
        <Badge
          className="absolute top-2 right-2 tabular-nums"
          variant="secondary"
        >
          x{item.quantity}
        </Badge>
      )}
      <ItemSprite
        className="size-10"
        name={item.name}
        url={item.sprite}
      />
      <span className="text-sm font-medium">{item.name}</span>
    </button>
  );
}
