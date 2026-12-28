import { useEventListener, useIntervalFn } from '@vueuse/core';
import { onMounted, reactive, readonly, ref } from 'vue';
import { useSession } from '@/app/auth/composables/useSession';
import { apiGet } from '@/shared/lib/api';

const MINUTE_IN_MS = 60_000;
const CHECK_INTERVAL_IN_MS = 10_000;

const count = ref(0);
let loadedAt = 0;
let ownerId: string | undefined;

function setCount(newCount: number) {
  count.value = newCount;
  loadedAt = Date.now();
}

/** They come from what other players do, so the count is checked every minute. */
export function useUnreadNotifications() {
  const session = useSession();

  async function refreshCount() {
    const userId = session.user?.id;

    if (!userId || document.hidden) return;

    if (userId !== ownerId) {
      ownerId = userId;
      count.value = 0;
      loadedAt = 0;
    }

    if (Date.now() - loadedAt < MINUTE_IN_MS) return;

    loadedAt = Date.now();

    try {
      const { unreadCount } = await apiGet<{ unreadCount: number }>(
        '/notifications/unread-count',
        { isSilent: true },
      );

      if (userId === ownerId) setCount(unreadCount);
    } catch {
      //
    }
  }

  onMounted(refreshCount);
  useIntervalFn(refreshCount, CHECK_INTERVAL_IN_MS);
  useEventListener(document, 'visibilitychange', refreshCount);

  return reactive({ count: readonly(count), setCount });
}
