import { reactive, ref, toRef } from 'vue';
import { toast } from 'vue-sonner';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type { Inventory } from '../types/inventory';

export function useInventory() {
  const inventory = useApiData<Inventory>(() => '/inventory');
  const isSavingXpShare = ref(false);

  async function setXpShare(isEnabled: boolean) {
    if (isSavingXpShare.value) return;

    isSavingXpShare.value = true;

    try {
      await apiPost('/inventory/xp-share', { isEnabled });
      await inventory.reload();

      toast.success(isEnabled ? 'XP Share on' : 'XP Share off', {
        description: isEnabled
          ? "Party Pokémon that don't fight now get half the XP from each battle."
          : 'Only the Pokémon that fight get XP from now on.',
      });
    } catch (error) {
      if (error instanceof ApiConflictError) await inventory.reload();
    } finally {
      isSavingXpShare.value = false;
    }
  }

  return reactive({
    data: toRef(inventory, 'data'),
    hasFailed: toRef(inventory, 'hasFailed'),
    reload: inventory.reload,
    isSavingXpShare,
    setXpShare,
  });
}
