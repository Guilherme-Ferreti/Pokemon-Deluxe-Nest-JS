import { reactive, ref } from 'vue';
import { toast } from 'vue-sonner';
import { ApiConflictError } from '@/shared/lib/api';
import { useReloadListing } from './useTradeListing';

type TradeActionOptions = {
  send: () => Promise<void>;
  successToast: () => { title: string; description: string };
};

/** Something done to the listing of the page or its offers, which reloads it. */
export function useTradeAction({ send, successToast }: TradeActionOptions) {
  const reloadListing = useReloadListing();
  const isRunning = ref(false);

  async function run() {
    if (isRunning.value) return;

    isRunning.value = true;

    const { title, description } = successToast();

    try {
      await send();

      toast.success(title, { description });

      await reloadListing();
    } catch (error) {
      if (error instanceof ApiConflictError) await reloadListing();
    } finally {
      isRunning.value = false;
    }
  }

  return reactive({ isRunning, run });
}
