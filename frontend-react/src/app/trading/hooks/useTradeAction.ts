import { toast } from 'sonner';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { useReloadListing } from './useReloadListing';

type TradeActionOptions = {
  send: () => Promise<void>;
  successToast: { title: string; description: string };
};

/** Something done to the listing of the page or its offers, which reloads it. */
export function useTradeAction({ send, successToast }: TradeActionOptions) {
  const reloadListing = useReloadListing();
  const { running, run } = useRunningAction<'action'>(reloadListing);

  return {
    isRunning: running !== undefined,
    run: () =>
      run('action', async () => {
        const { title, description } = successToast;

        await send();

        toast.success(title, { description });

        await reloadListing();
      }),
  };
}
