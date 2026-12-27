import { createRouter, createWebHistory } from 'vue-router';
import { guestOnly } from '@/app/auth/guards/guest-only';

declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
  }
}

const appName = 'Pokémon Deluxe';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/app/public/pages/home/index.vue'),
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/app/auth/pages/login/index.vue'),
      meta: { title: 'Login' },
      beforeEnter: guestOnly,
    },
    {
      path: '/registration',
      name: 'registration',
      component: () => import('@/app/auth/pages/registration/index.vue'),
      meta: { title: 'Registration' },
      beforeEnter: guestOnly,
    },
  ],
});

router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - ${appName}` : appName;
});

export default router;
