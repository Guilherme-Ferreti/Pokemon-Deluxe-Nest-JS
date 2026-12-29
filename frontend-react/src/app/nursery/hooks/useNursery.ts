import { toast } from 'sonner';
import { setSessionMoney } from '@/app/auth/lib/session';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import type { Nursery } from '../types/nursery';

export function useNursery() {
  const { data, isLoading, hasFailed, reload } =
    useApiData<Nursery>('/nursery');
  const { running: actingIncubator, run } = useRunningAction<number>(reload);

  const purchaseIncubator = (index: number) =>
    run(index, async () => {
      const { money } = await apiPost<{ money: number }>(
        `/nursery/incubators/${index}/purchase`,
        {},
      );

      setSessionMoney(money);

      toast.success('Incubator purchased', {
        description: 'You have successfully purchased an incubator.',
      });

      await reload();
    });

  const placeEgg = (index: number) =>
    run(index, async () => {
      await apiPost(`/nursery/incubators/${index}/place-egg`, {});

      toast.success('Egg placed', {
        description: 'Your egg is now incubating.',
      });

      await reload();
    });

  const hatchEgg = (index: number) =>
    run(index, async () => {
      const { name } = await apiPost<{ name: string }>(
        `/nursery/incubators/${index}/hatch-egg`,
        {},
      );

      toast.success('Egg hatched', {
        description: `${name} has hatched! Catch it to add it to your collection.`,
      });

      await reload();
    });

  async function checkForReadyEggs() {
    if (!isLoading) await reload();
  }

  return {
    data,
    hasFailed,
    reload,
    actingIncubator,
    purchaseIncubator,
    placeEgg,
    hatchEgg,
    checkForReadyEggs,
  };
}
