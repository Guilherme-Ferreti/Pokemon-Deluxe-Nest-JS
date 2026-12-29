import { IconXMark } from '@tabler/icons-react';
import { useState } from 'react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useInventory } from '../../hooks/useInventory';
import { isXpShare } from '../../lib/xp-share';
import type { OwnedItem } from '../../types/inventory';
import { InventoryItemDialog } from './InventoryItemDialog';
import { InventoryTabs } from './InventoryTabs';
import { XpShareSwitch } from './XpShareSwitch';

const breadcrumbs = [
  { name: 'Inventory', to: routes.inventory() },
  { name: 'List' },
];

export function InventoryPage() {
  const inventory = useInventory();

  const [isItemDialogOpen, setIsItemDialogOpen] = useState(false);

  const [selectedItem, setSelectedItem] = useState<OwnedItem>();

  function openItemDialog(item: OwnedItem) {
    setSelectedItem(item);
    setIsItemDialogOpen(true);
  }

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Inventory"
        description="Everything you own."
      />
      {inventory.data ? (
        <>
          <InventoryTabs
            inventory={inventory.data}
            onSelect={openItemDialog}
          />
          {selectedItem ? (
            <InventoryItemDialog
              open={isItemDialogOpen}
              onOpenChange={setIsItemDialogOpen}
              item={selectedItem}
            >
              {isXpShare(selectedItem) && (
                <XpShareSwitch
                  isEnabled={inventory.data.isXpShareEnabled}
                  loading={inventory.isSavingXpShare}
                  onChange={inventory.setXpShare}
                />
              )}
            </InventoryItemDialog>
          ) : null}
        </>
      ) : inventory.hasFailed ? (
        <AppErrorState
          title="We couldn't load your inventory"
          data-test="inventory__error-state"
          icon={IconXMark}
          onRetry={inventory.reload}
        />
      ) : (
        <AppSkeletonGroup
          className="flex flex-col gap-4"
          label="Loading your inventory"
        >
          <Skeleton className="h-9 w-full max-w-md" />
          <div className="grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-4">
            {Array.from({ length: 12 }, (_, index) => (
              <Skeleton
                className="h-28 rounded-xl"
                key={index}
              />
            ))}
          </div>
        </AppSkeletonGroup>
      )}
    </AuthenticatedLayout>
  );
}
