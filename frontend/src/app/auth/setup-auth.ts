import type { RouteLocationNormalized, Router } from 'vue-router';
import { useSession } from './composables/useSession';

export function setupAuth(router: Router) {
  const session = useSession();

  function redirectFrom({ meta }: RouteLocationNormalized) {
    if (meta.guestOnly && session.user) return { name: 'dashboard' };
    if (meta.authOnly && !session.user) return { name: 'login' };
  }

  router.beforeEach(async (to) => {
    if (to.meta.guestOnly || to.meta.authOnly) await session.loadSession();

    return redirectFrom(to) ?? true;
  });

  session.syncSessionWithOtherTabs(() => {
    const redirect = redirectFrom(router.currentRoute.value);

    if (redirect) return router.push(redirect);
  });

  void session.loadSession();
}
