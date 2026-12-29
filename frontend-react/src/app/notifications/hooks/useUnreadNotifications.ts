import { useEffect } from 'react';
import { create } from 'zustand';
import { getSessionUser } from '@/app/auth/lib/session';
import { apiGet } from '@/shared/lib/api';

const MINUTE_IN_MS = 60_000;
const CHECK_INTERVAL_IN_MS = 10_000;

const useStore = create(() => ({ count: 0 }));

let loadedAt = 0;
let ownerId: string | undefined;

export function setUnreadCount(count: number) {
  useStore.setState({ count });
  loadedAt = Date.now();
}

async function refreshCount() {
  const userId = getSessionUser()?.id;

  if (!userId || document.hidden) return;

  if (userId !== ownerId) {
    ownerId = userId;
    useStore.setState({ count: 0 });
    loadedAt = 0;
  }

  if (Date.now() - loadedAt < MINUTE_IN_MS) return;

  loadedAt = Date.now();

  try {
    const { unreadCount } = await apiGet<{ unreadCount: number }>(
      '/notifications/unread-count',
      { isSilent: true },
    );

    if (userId === ownerId) setUnreadCount(unreadCount);
  } catch {
    // The next check tries again.
  }
}

/** They come from what other players do, so the count is checked every minute. */
export function useUnreadNotifications() {
  const { count } = useStore();

  useEffect(() => {
    void refreshCount();

    const timer = setInterval(refreshCount, CHECK_INTERVAL_IN_MS);

    document.addEventListener('visibilitychange', refreshCount);

    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshCount);
    };
  }, []);

  return { count };
}
