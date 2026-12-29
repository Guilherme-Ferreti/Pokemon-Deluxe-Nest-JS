import type { ReactNode } from 'react';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { isXpShare } from '../../lib/xp-share';
import type { OwnedItem } from '../../types/inventory';

type InventoryItemDialogProps = {
  item: OwnedItem;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children?: ReactNode;
};

export function InventoryItemDialog({
  item,
  open,
  onOpenChange,
  children,
}: InventoryItemDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent data-test="inventory-item-dialog">
        <DialogHeader className="flex-row items-start gap-4 text-left">
          <ItemSprite
            className="size-16 shrink-0"
            name={item.name}
            url={item.sprite}
          />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-1">
              <DialogTitle>{item.name}</DialogTitle>
              {isXpShare(item) && <Badge variant="secondary">Key item</Badge>}
            </div>
            <DialogDescription>{item.description}</DialogDescription>
            {!isXpShare(item) && (
              <p className="text-sm tabular-nums">
                You own <span className="font-semibold">{item.quantity}</span>
              </p>
            )}
          </div>
        </DialogHeader>
        {children}
        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="ghost"
            >
              Close
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
