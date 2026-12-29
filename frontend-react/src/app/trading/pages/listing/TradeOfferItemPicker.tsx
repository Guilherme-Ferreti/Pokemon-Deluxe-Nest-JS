import { IconBackpack, IconSearch } from '@tabler/icons-react';
import { useState } from 'react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppInput } from '@/shared/components/form/AppInput';
import { AppQuantityInput } from '@/shared/components/form/AppQuantityInput';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { Skeleton } from '@/shared/components/ui/skeleton';
import type { useMakeOfferForm } from '../../hooks/useMakeOfferForm';

type TradeOfferItemPickerProps = {
  form: ReturnType<typeof useMakeOfferForm>;
};

export function TradeOfferItemPicker({ form }: TradeOfferItemPickerProps) {
  const [search, setSearch] = useState('');

  function getVisibleItems() {
    const term = search.trim().toLowerCase();

    return (form.ownedItems ?? []).filter(({ name }) =>
      name.toLowerCase().includes(term),
    );
  }

  const visibleItems = getVisibleItems();

  return (
    <div className="flex flex-col gap-3">
      <AppInput
        value={search}
        onValueChange={setSearch}
        type="search"
        name="itemSearch"
        placeholder="Search your items..."
        icon={IconSearch}
      />
      {form.hasFailedToLoadItems ? (
        <AppErrorState
          title="We couldn't load your items"
          data-test="trade-offer-item-picker__error-state"
          icon={IconBackpack}
          onRetry={form.reloadItems}
        />
      ) : !form.ownedItems ? (
        <AppSkeletonGroup
          className="flex flex-col gap-2"
          label="Loading your items"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton
              className="h-12 rounded-lg"
              key={index}
            />
          ))}
        </AppSkeletonGroup>
      ) : visibleItems.length === 0 ? (
        <p
          className="text-sm text-muted-foreground"
          data-test="trade-offer-item-picker__empty-text"
        >
          {form.ownedItems.length === 0
            ? "You don't own any items to offer."
            : 'No items match your search.'}
        </p>
      ) : (
        <ul className="flex flex-col divide-y">
          {visibleItems.map((item) => (
            <li
              className="flex items-center gap-3 py-2"
              key={item.itemId}
              data-test={`trade-offer-item-picker__item-${item.itemId}`}
            >
              <ItemSprite
                url={item.sprite}
                name={item.name}
              />
              <span className="flex flex-1 flex-col text-sm">
                <strong>{item.name}</strong>
                <span className="text-xs text-muted-foreground tabular-nums">
                  You own {item.quantity}
                </span>
              </span>
              <AppQuantityInput
                label={`${item.name} to offer`}
                min={0}
                max={item.quantity}
                disabled={
                  form.isItemLimitReached && form.quantityOf(item) === 0
                }
                value={form.quantityOf(item)}
                onValueChange={(event) => form.setQuantity(item, event)}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
