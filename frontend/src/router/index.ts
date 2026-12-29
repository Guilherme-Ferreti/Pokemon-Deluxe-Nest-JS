import { createRouter, createWebHistory } from 'vue-router';
import { setPageTitle } from '@/shared/lib/page-title';

declare module 'vue-router' {
  interface RouteMeta {
    title?: string;
    guestOnly?: boolean;
    authOnly?: boolean;
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.path !== from.path) return { top: 0 };
  },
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
      meta: { title: 'Login', guestOnly: true },
    },
    {
      path: '/registration',
      name: 'registration',
      component: () => import('@/app/auth/pages/registration/index.vue'),
      meta: { title: 'Registration', guestOnly: true },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/app/dashboard/pages/dashboard/index.vue'),
      meta: { title: 'Dashboard', authOnly: true },
    },
    {
      path: '/explore',
      name: 'explore',
      component: () => import('@/app/exploration/pages/explore/index.vue'),
      meta: { title: 'Explore', authOnly: true },
    },
    {
      path: '/explore/:area',
      name: 'explore-area',
      component: () => import('@/app/exploration/pages/area/index.vue'),
      meta: { title: 'Explore', authOnly: true },
    },
    {
      path: '/trainers',
      name: 'trainers',
      component: () => import('@/app/trainers/pages/trainers/index.vue'),
      meta: { title: 'Trainers', authOnly: true },
    },
    {
      path: '/gyms',
      name: 'gyms',
      component: () => import('@/app/gyms/pages/gyms/index.vue'),
      meta: { title: 'Gyms', authOnly: true },
    },
    {
      path: '/party',
      name: 'party',
      component: () => import('@/app/party/pages/party/index.vue'),
      meta: { title: 'Your Party', authOnly: true },
    },
    {
      path: '/box',
      name: 'box',
      component: () => import('@/app/box/pages/box/index.vue'),
      meta: { title: 'Your Box', authOnly: true },
    },
    {
      path: '/box/:pokemonId',
      name: 'box-pokemon',
      component: () => import('@/app/box/pages/pokemon/index.vue'),
      meta: { title: 'Your Box', authOnly: true },
    },
    {
      path: '/battle',
      name: 'battle',
      component: () => import('@/app/battle/pages/battle/index.vue'),
      meta: { title: 'Battle', authOnly: true },
    },
    {
      path: '/nursery',
      name: 'nursery',
      component: () => import('@/app/nursery/pages/nursery/index.vue'),
      meta: { title: 'Nursery', authOnly: true },
    },
    {
      path: '/inventory',
      name: 'inventory',
      component: () => import('@/app/inventory/pages/inventory/index.vue'),
      meta: { title: 'Inventory', authOnly: true },
    },
    {
      path: '/shop',
      name: 'shop',
      component: () => import('@/app/shop/pages/shop/index.vue'),
      meta: { title: 'Shop', authOnly: true },
    },
    {
      path: '/trading',
      name: 'trading',
      component: () => import('@/app/trading/pages/market/index.vue'),
      meta: { title: 'Trade market', authOnly: true },
    },
    {
      path: '/trading/mine',
      name: 'my-trades',
      component: () => import('@/app/trading/pages/mine/index.vue'),
      meta: { title: 'My trades', authOnly: true },
    },
    {
      path: '/trading/listings/:listingId',
      name: 'trade-listing',
      component: () => import('@/app/trading/pages/listing/index.vue'),
      meta: { title: 'Trade market', authOnly: true },
    },
    {
      path: '/battle-tower',
      name: 'battle-tower',
      component: () => import('@/app/battle-tower/pages/tower/index.vue'),
      meta: { title: 'Battle Tower', authOnly: true },
    },
    {
      path: '/missions',
      name: 'missions',
      component: () => import('@/app/missions/pages/missions/index.vue'),
      meta: { title: 'Missions', authOnly: true },
    },
    {
      path: '/players',
      name: 'players',
      component: () => import('@/app/players/pages/players/index.vue'),
      meta: { title: 'Players', authOnly: true },
    },
    {
      path: '/players/:username',
      name: 'player',
      component: () => import('@/app/players/pages/player/index.vue'),
      meta: { title: 'Players', authOnly: true },
    },
    {
      path: '/pokedex',
      name: 'pokedex',
      component: () => import('@/app/pokedex/pages/pokedex/index.vue'),
      meta: { title: 'Pokédex', authOnly: true },
    },
    {
      path: '/pokedex/:slug',
      name: 'pokedex-species',
      component: () => import('@/app/pokedex/pages/species/index.vue'),
      meta: { title: 'Pokédex', authOnly: true },
    },
    {
      path: '/attackdex',
      name: 'attackdex',
      component: () => import('@/app/attackdex/pages/attackdex/index.vue'),
      meta: { title: 'Attackdex', authOnly: true },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/app/public/pages/not-found/index.vue'),
      meta: { title: 'Page not found' },
    },
  ],
});

router.afterEach((to) => {
  setPageTitle(to.meta.title);
});

export default router;
