import { logout, useSessionStore } from '../lib/session';

export function useSession() {
  const { user, isLoading, isLoggingOut } = useSessionStore();

  return { user, isLoading, isLoggingOut, logout };
}
