import { toast } from 'sonner';
import { setSessionMoney } from '@/app/auth/lib/session';
import { useForm } from '@/shared/hooks/useForm';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type { BuyableItem } from '../types/shop';

type BuyItemFormOptions = {
  onBought: () => unknown;
  onRefused: () => unknown;
};

export function useBuyItemForm(
  { id, itemType, name }: BuyableItem,
  { onBought, onRefused }: BuyItemFormOptions,
) {
  async function buy(quantity: number) {
    try {
      return await apiPost<{ money: number }>('/shop/buy', {
        itemType,
        itemId: id,
        quantity,
      });
    } catch (error) {
      if (error instanceof ApiConflictError) onRefused();

      throw error;
    }
  }

  const form = useForm<{ quantity: number }, { money: number }>({
    initialValues: { quantity: 1 },
    submit: ({ quantity }) => buy(quantity),
    onSuccess: ({ money }, { quantity }) => {
      setSessionMoney(money);

      toast.success('Purchase complete', {
        description: `You bought ${quantity}x ${name}.`,
      });

      form.setValue('quantity', 1);

      return onBought();
    },
  });

  return form;
}
