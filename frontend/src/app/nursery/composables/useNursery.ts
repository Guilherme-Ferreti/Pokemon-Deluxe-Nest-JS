import { reactive, ref, toRef } from 'vue';
import { toast } from 'vue-sonner';
import { useSession } from '@/app/auth/composables/useSession';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type { Nursery } from '../types/nursery';

export function useNursery() {
  const session = useSession();
  const nursery = useApiData<Nursery>(() => '/nursery');
  const isActing = ref(false);

  async function act(action: () => Promise<void>) {
    if (isActing.value) return;

    isActing.value = true;

    try {
      await action();
      await nursery.reload();
    } catch (error) {
      if (error instanceof ApiConflictError) await nursery.reload();
    } finally {
      isActing.value = false;
    }
  }

  const purchaseIncubator = (index: number) =>
    act(async () => {
      const { money } = await apiPost<{ money: number }>(
        `/nursery/incubators/${index}/purchase`,
        {},
      );

      if (session.user) session.setSessionUser({ ...session.user, money });

      toast.success('Incubator purchased', {
        description: 'You have successfully purchased an incubator.',
      });
    });

  const placeEgg = (index: number) =>
    act(async () => {
      await apiPost(`/nursery/incubators/${index}/place-egg`, {});

      toast.success('Egg placed', {
        description: 'Your egg is now incubating.',
      });
    });

  const hatchEgg = (index: number) =>
    act(async () => {
      const { name } = await apiPost<{ name: string }>(
        `/nursery/incubators/${index}/hatch-egg`,
        {},
      );

      toast.success('Egg hatched', {
        description: `${name} has hatched! Catch it to add it to your collection.`,
      });
    });

  async function checkForReadyEggs() {
    if (!nursery.isLoading) await nursery.reload();
  }

  return reactive({
    data: toRef(nursery, 'data'),
    hasFailed: toRef(nursery, 'hasFailed'),
    reload: nursery.reload,
    isActing,
    purchaseIncubator,
    placeEgg,
    hatchEgg,
    checkForReadyEggs,
  });
}
