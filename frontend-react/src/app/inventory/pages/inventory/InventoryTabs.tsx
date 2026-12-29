import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/hooks/useTabInUrl';
import type { Inventory, OwnedItem } from '../../types/inventory';
import { InventoryItemsGrid } from './InventoryItemsGrid';
import { toOptions } from '@/shared/lib/labels';

type InventoryTabsProps = {
  inventory: Inventory;
  onSelect: (item: OwnedItem) => void;
};

const tabLabels = {
  balls: 'Balls',
  'evolution-items': 'Evolution items',
  tms: 'TMs',
  'boost-stones': 'Boost stones',
  'key-items': 'Key items',
};

export function InventoryTabs({ inventory, onSelect }: InventoryTabsProps) {
  const [selectedTab, selectTab] = useTabInUrl(tabLabels, 'balls');

  return (
    <Tabs
      className="gap-4"
      value={selectedTab}
      onValueChange={selectTab}
      data-test="inventory-tabs"
    >
      <TabsList className="h-auto max-w-full flex-wrap justify-start">
        {toOptions(tabLabels).map(({ value: tab, label }) => (
          <TabsTrigger
            key={tab}
            value={tab}
            data-test={`inventory-tabs__${tab}-button`}
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="balls">
        <InventoryItemsGrid
          emptyTitle="No balls yet"
          emptyDescription="Buy them in the Shop or earn them from missions."
          shopTab="balls"
          items={inventory.pokeballs}
          onSelect={(event) => onSelect(event)}
        />
      </TabsContent>
      <TabsContent value="evolution-items">
        <InventoryItemsGrid
          emptyTitle="No evolution items yet"
          emptyDescription="Buy them in the Shop or earn them from missions."
          shopTab="evolution-items"
          items={inventory.evolutionItems}
          onSelect={(event) => onSelect(event)}
        />
      </TabsContent>
      <TabsContent value="tms">
        <InventoryItemsGrid
          emptyTitle="No TMs yet"
          emptyDescription="Buy them in the Shop or earn them from missions."
          shopTab="tms"
          items={inventory.tms}
          onSelect={(event) => onSelect(event)}
        />
      </TabsContent>
      <TabsContent value="boost-stones">
        <InventoryItemsGrid
          emptyTitle="No boost stones yet"
          emptyDescription="Earn them from missions."
          items={inventory.boostStones}
          onSelect={(event) => onSelect(event)}
        />
      </TabsContent>
      <TabsContent value="key-items">
        <InventoryItemsGrid
          emptyTitle="No key items yet"
          emptyDescription="Earn them from missions."
          items={inventory.keyItems}
          isXpShareEnabled={inventory.isXpShareEnabled}
          onSelect={(event) => onSelect(event)}
        />
      </TabsContent>
    </Tabs>
  );
}
