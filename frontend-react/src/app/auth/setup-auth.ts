import {
  matchRoutes,
  redirect,
  type createBrowserRouter,
  type LoaderFunction,
} from 'react-router';
import { toast } from 'sonner';
import { setUnauthenticatedHandler } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';
import {
  getSessionUser,
  loadSession,
  setSessionUser,
  syncSessionWithOtherTabs,
} from './lib/session';

export type Access = 'guest-only' | 'auth-only';

function redirectPath(access: Access | undefined) {
  const user = getSessionUser();

  if (access === 'guest-only' && user) return routes.dashboard();
  if (access === 'auth-only' && !user) return routes.login();
}

/** The loader of a page that needs the player to be logged in, or out. */
export const guard =
  (access: Access): LoaderFunction =>
  async () => {
    await loadSession();

    const path = redirectPath(access);

    return path ? redirect(path) : null;
  };

export function setupAuth(router: ReturnType<typeof createBrowserRouter>) {
  function currentAccess(): Access | undefined {
    const matches = matchRoutes(router.routes, router.state.location);

    return matches?.at(-1)?.route.handle?.access;
  }

  setUnauthenticatedHandler(async () => {
    setSessionUser(null);

    await router.navigate(routes.login());

    toast.warning("You're not logged in", {
      id: 'unauthenticated',
      description: 'Your session has ended. Please log in to continue.',
    });
  });

  syncSessionWithOtherTabs(() => {
    const path = redirectPath(currentAccess());

    if (path) return router.navigate(path);
  });

  void loadSession();
}
