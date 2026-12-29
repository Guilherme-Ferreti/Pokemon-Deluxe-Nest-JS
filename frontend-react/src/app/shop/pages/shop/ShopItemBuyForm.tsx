import { useState } from 'react';
import { useSession } from '@/app/auth/hooks/useSession';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppQuantityInput } from '@/shared/components/form/AppQuantityInput';
import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import { useBuyItemForm } from '../../hooks/useBuyItemForm';
import type { BuyableItem } from '../../types/shop';
import { ConfirmPurchaseDialog } from './ConfirmPurchaseDialog';

type ShopItemBuyFormProps = {
  item: BuyableItem;
  maxStack: number;
  confirmPurchaseOver: number;
  onRefresh: () => void;
};

export function ShopItemBuyForm({
  item,
  maxStack,
  confirmPurchaseOver,
  onRefresh,
}: ShopItemBuyFormProps) {
  const session = useSession();

  const form = useBuyItemForm(item, {
    onBought: closeAndRefresh,
    onRefused: closeAndRefresh,
  });

  const [isConfirming, setIsConfirming] = useState(false);

  const money = session.user?.money ?? 0;

  const totalPrice = form.values.quantity * item.price;

  const roomInStack = maxStack - item.ownedQuantity;

  const isStackFull = roomInStack < 1;

  const canBuy = !isStackFull && totalPrice <= money;

  function handleSubmit() {
    if (!canBuy) return;

    if (totalPrice > confirmPurchaseOver) {
      setIsConfirming(true);
    } else {
      void form.submit();
    }
  }

  function closeAndRefresh() {
    setIsConfirming(false);
    onRefresh();
  }

  return (
    <form
      className="flex flex-wrap items-center justify-center gap-2"
      noValidate
      data-test={`shop-item-${item.slug}-buy-form`}
      onSubmit={(event) => {
        event.preventDefault();
        handleSubmit();
      }}
    >
      <AppQuantityInput
        value={form.values.quantity}
        onValueChange={(value) => form.setValue('quantity', value)}
        label={`Quantity of ${item.name}`}
        max={Math.max(1, roomInStack)}
        disabled={form.isSubmitting}
      />
      <div className="flex flex-col items-end gap-0.5">
        <AppButton
          className="w-44"
          type="submit"
          variant="outline"
          data-test={`shop-item-${item.slug}-buy-form__buy-button`}
          loading={form.isSubmitting}
          disabled={!canBuy}
        >
          Buy · <MoneyAmount amount={totalPrice} />
        </AppButton>
        {isStackFull && (
          <span
            className="text-xs text-destructive"
            data-test={`shop-item-${item.slug}-buy-form__stack-full-indicator`}
          >
            Your stack is full
          </span>
        )}
      </div>
      <ConfirmPurchaseDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        itemName={item.name}
        quantity={form.values.quantity}
        totalPrice={totalPrice}
        moneyLeft={money - totalPrice}
        loading={form.isSubmitting}
        onConfirm={form.submit}
      />
    </form>
  );
}
