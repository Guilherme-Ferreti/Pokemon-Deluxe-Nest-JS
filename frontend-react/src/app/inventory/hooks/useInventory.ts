import { toast } from 'sonner';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import type { Inventory } from '../types/inventory';

export function useInventory() {
  const { data, hasFailed, reload } = useApiData<Inventory>('/inventory');
  const { running, run } = useRunningAction<'xp-share'>(reload);

  const setXpShare = (isEnabled: boolean) =>
    run('xp-share', async () => {
      await apiPost('/inventory/xp-share', { isEnabled });
      await reload();

      toast.success(isEnabled ? 'XP Share on' : 'XP Share off', {
        description: isEnabled
          ? "Party Pokémon that don't fight now get half the XP from each battle."
          : 'Only the Pokémon that fight get XP from now on.',
      });
    });

  return {
    data,
    hasFailed,
    reload,
    isSavingXpShare: running !== undefined,
    setXpShare,
  };
}
