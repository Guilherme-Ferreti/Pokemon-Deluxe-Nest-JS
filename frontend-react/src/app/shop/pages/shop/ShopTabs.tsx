import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { useTabInUrl } from '@/shared/hooks/useTabInUrl';
import type { Shop } from '../../types/shop';
import { ShopItemRow } from './ShopItemRow';
import { ShopItemsList } from './ShopItemsList';
import { toOptions } from '@/shared/lib/labels';

type ShopTabsProps = {
  shop: Shop;
  onRefresh: () => void;
};

const tabLabels = {
  balls: 'Balls',
  'evolution-items': 'Evolution items',
  tms: "Today's TMs",
};

export function ShopTabs({ shop, onRefresh }: ShopTabsProps) {
  const [selectedTab, selectTab] = useTabInUrl(tabLabels, 'balls');

  return (
    <Tabs
      className="gap-4"
      value={selectedTab}
      onValueChange={selectTab}
      data-test="shop-tabs"
    >
      <TabsList>
        {toOptions(tabLabels).map(({ value: tab, label }) => (
          <TabsTrigger
            key={tab}
            value={tab}
            data-test={`shop-tabs__${tab}-button`}
          >
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="balls">
        <ShopItemsList>
          {shop.pokeballs.map((pokeball) => (
            <ShopItemRow
              key={pokeball.id}
              item={pokeball}
              maxStack={shop.maxStack}
              confirmPurchaseOver={shop.confirmPurchaseOver}
              onRefresh={() => onRefresh()}
            >
              {pokeball.description}
            </ShopItemRow>
          ))}
        </ShopItemsList>
      </TabsContent>
      <TabsContent value="evolution-items">
        <ShopItemsList>
          {shop.evolutionItems.map((evolutionItem) => (
            <ShopItemRow
              key={evolutionItem.id}
              item={evolutionItem}
              maxStack={shop.maxStack}
              confirmPurchaseOver={shop.confirmPurchaseOver}
              onRefresh={() => onRefresh()}
            >
              {evolutionItem.description}
            </ShopItemRow>
          ))}
        </ShopItemsList>
      </TabsContent>
      <TabsContent value="tms">
        <ShopItemsList>
          {shop.tms.map((tm) => (
            <ShopItemRow
              key={tm.id}
              item={tm}
              maxStack={shop.maxStack}
              confirmPurchaseOver={shop.confirmPurchaseOver}
              onRefresh={() => onRefresh()}
            >
              <div className="flex items-center gap-2">
                <PokemonTypeBadges types={[tm.type]} /> Power {tm.power ?? '—'}
              </div>
            </ShopItemRow>
          ))}
        </ShopItemsList>
      </TabsContent>
    </Tabs>
  );
}
