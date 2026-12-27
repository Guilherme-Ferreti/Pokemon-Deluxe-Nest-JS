import type { RouteLocationNormalized, Router } from 'vue-router';
import { useSession } from './composables/useSession';

export function setupAuth(router: Router) {
  const session = useSession();

  const isBlocked = (route: RouteLocationNormalized) =>
    !!route.meta.guestOnly && !!session.user;

  router.beforeEach(async (to) => {
    if (to.meta.guestOnly) await session.loadSession();

    return isBlocked(to) ? { name: 'home' } : true;
  });

  session.syncSessionWithOtherTabs(() => {
    if (isBlocked(router.currentRoute.value)) {
      return router.push({ name: 'home' });
    }
  });

  void session.loadSession();
}
