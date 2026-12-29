import { create } from 'zustand';
import { apiGet, apiPost } from '@/shared/lib/api';
import type { Session, SessionUser } from '../types/session';

type SessionState = {
  user: SessionUser | null;
  isLoading: boolean;
  isLoggingOut: boolean;
};

/** Outside of React, because the router and the API client need it too. */
export const useSessionStore = create<SessionState>(() => ({
  user: null,
  isLoading: true,
  isLoggingOut: false,
}));

const otherTabs = new BroadcastChannel('session');

let request: Promise<void> | undefined;

async function fetchSession() {
  try {
    const { user } = await apiGet<Session>('/auth/session');

    useSessionStore.setState({ user });
  } catch {
    request = undefined;
  } finally {
    useSessionStore.setState({ isLoading: false });
  }
}

export const getSessionUser = () => useSessionStore.getState().user;

export function loadSession() {
  return (request ??= fetchSession());
}

export function setSessionUser(user: SessionUser | null) {
  useSessionStore.setState({ user });
  otherTabs.postMessage(user);
}

export function setSessionMoney(money: number) {
  const user = getSessionUser();

  if (user) setSessionUser({ ...user, money });
}

export function addSessionMoney(amount: number) {
  const user = getSessionUser();

  if (user) setSessionUser({ ...user, money: user.money + amount });
}

export function syncSessionWithOtherTabs(onChange: () => unknown) {
  otherTabs.onmessage = ({ data }: MessageEvent<SessionUser | null>) => {
    useSessionStore.setState({ user: data });
    onChange();
  };
}

/** Tells whether the player is logged out. */
export async function logout() {
  if (useSessionStore.getState().isLoggingOut) return false;

  useSessionStore.setState({ isLoggingOut: true });

  try {
    await apiPost('/auth/logout', {});

    setSessionUser(null);
  } catch {
    // The API client already told the player what went wrong.
  } finally {
    useSessionStore.setState({ isLoggingOut: false });
  }

  return getSessionUser() === null;
}
