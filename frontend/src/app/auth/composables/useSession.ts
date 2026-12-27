import { reactive, readonly, ref } from 'vue';
import { apiGet, apiPost } from '@/shared/lib/api';
import type { Session, SessionUser } from '../types/session';

const user = ref<SessionUser | null>(null);
const isLoading = ref(true);
const isLoggingOut = ref(false);
let request: Promise<void> | undefined;

const otherTabs = new BroadcastChannel('session');

async function fetchSession() {
  try {
    const session = await apiGet<Session>('/auth/session');

    user.value = session.user;
  } catch {
    request = undefined;
  } finally {
    isLoading.value = false;
  }
}

function loadSession() {
  return (request ??= fetchSession());
}

function setSessionUser(newUser: SessionUser | null) {
  user.value = newUser;
  otherTabs.postMessage(newUser);
}

function syncSessionWithOtherTabs(onChange: () => unknown) {
  otherTabs.onmessage = ({ data }: MessageEvent<SessionUser | null>) => {
    user.value = data;
    onChange();
  };
}

async function logout() {
  if (isLoggingOut.value) return;

  isLoggingOut.value = true;

  try {
    await apiPost('/auth/logout', {});

    setSessionUser(null);
  } catch {
    //
  } finally {
    isLoggingOut.value = false;
  }
}

export function useSession() {
  return reactive({
    user: readonly(user),
    isLoading: readonly(isLoading),
    isLoggingOut: readonly(isLoggingOut),
    loadSession,
    setSessionUser,
    syncSessionWithOtherTabs,
    logout,
  });
}
