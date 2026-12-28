import { toast } from 'vue-sonner';
import { useSession } from '@/app/auth/composables/useSession';
import { useForm } from '@/shared/composables/useForm';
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
  const session = useSession();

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
    onSuccess: ({ money }) => {
      if (session.user) session.setSessionUser({ ...session.user, money });

      toast.success('Purchase complete', {
        description: `You bought ${form.values.quantity}x ${name}.`,
      });

      form.values.quantity = 1;

      return onBought();
    },
  });

  return form;
}
