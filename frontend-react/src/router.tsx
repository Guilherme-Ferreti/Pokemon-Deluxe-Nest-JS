import type { ComponentType } from 'react';
import { createBrowserRouter, type RouteObject } from 'react-router';
import { guard, setupAuth, type Access } from '@/app/auth/setup-auth';
import { App } from './App';
import { AppError } from './AppError';
import { setPageTitle } from './shared/lib/page-title';

type Page = {
  path: string;
  title?: string;
  access?: Access;
  load: () => Promise<ComponentType>;
};

const page = ({ path, title, access, load }: Page): RouteObject => ({
  path,
  handle: { title, access },
  loader: access && guard(access),
  lazy: { Component: load },
});

export const router = createBrowserRouter(
  [
    {
      element: <App />,
      errorElement: <AppError />,
      hydrateFallbackElement: <></>,
      children: [
        page({
          path: '/',
          load: async () => (await import('@/app/public/pages/home')).HomePage,
        }),
        page({
          path: '/login',
          title: 'Login',
          access: 'guest-only',
          load: async () => (await import('@/app/auth/pages/login')).LoginPage,
        }),
        page({
          path: '/registration',
          title: 'Registration',
          access: 'guest-only',
          load: async () =>
            (await import('@/app/auth/pages/registration')).RegistrationPage,
        }),
        page({
          path: '/dashboard',
          title: 'Dashboard',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/dashboard/pages/dashboard')).DashboardPage,
        }),
        page({
          path: '/explore',
          title: 'Explore',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/exploration/pages/explore')).ExplorePage,
        }),
        page({
          path: '/explore/:area',
          title: 'Explore',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/exploration/pages/area')).AreaPage,
        }),
        page({
          path: '/trainers',
          title: 'Trainers',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/trainers/pages/trainers')).TrainersPage,
        }),
        page({
          path: '/gyms',
          title: 'Gyms',
          access: 'auth-only',
          load: async () => (await import('@/app/gyms/pages/gyms')).GymsPage,
        }),
        page({
          path: '/party',
          title: 'Your Party',
          access: 'auth-only',
          load: async () => (await import('@/app/party/pages/party')).PartyPage,
        }),
        page({
          path: '/box',
          title: 'Your Box',
          access: 'auth-only',
          load: async () => (await import('@/app/box/pages/box')).BoxPage,
        }),
        page({
          path: '/box/:pokemonId',
          title: 'Your Box',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/box/pages/pokemon')).PokemonPage,
        }),
        page({
          path: '/battle',
          title: 'Battle',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/battle/pages/battle')).BattlePage,
        }),
        page({
          path: '/nursery',
          title: 'Nursery',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/nursery/pages/nursery')).NurseryPage,
        }),
        page({
          path: '/inventory',
          title: 'Inventory',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/inventory/pages/inventory')).InventoryPage,
        }),
        page({
          path: '/shop',
          title: 'Shop',
          access: 'auth-only',
          load: async () => (await import('@/app/shop/pages/shop')).ShopPage,
        }),
        page({
          path: '/trading',
          title: 'Trade market',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/trading/pages/market')).MarketPage,
        }),
        page({
          path: '/trading/mine',
          title: 'My trades',
          access: 'auth-only',
          load: async () => (await import('@/app/trading/pages/mine')).MinePage,
        }),
        page({
          path: '/trading/listings/:listingId',
          title: 'Trade market',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/trading/pages/listing')).ListingPage,
        }),
        page({
          path: '/battle-tower',
          title: 'Battle Tower',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/battle-tower/pages/tower')).TowerPage,
        }),
        page({
          path: '/missions',
          title: 'Missions',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/missions/pages/missions')).MissionsPage,
        }),
        page({
          path: '/players',
          title: 'Players',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/players/pages/players')).PlayersPage,
        }),
        page({
          path: '/players/:playerId',
          title: 'Players',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/players/pages/player')).PlayerPage,
        }),
        page({
          path: '/pokedex',
          title: 'Pokédex',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/pokedex/pages/pokedex')).PokedexPage,
        }),
        page({
          path: '/pokedex/:slug',
          title: 'Pokédex',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/pokedex/pages/species')).SpeciesPage,
        }),
        page({
          path: '/attackdex',
          title: 'Attackdex',
          access: 'auth-only',
          load: async () =>
            (await import('@/app/attackdex/pages/attackdex')).AttackdexPage,
        }),
        page({
          path: '*',
          title: 'Page not found',
          load: async () =>
            (await import('@/app/public/pages/not-found')).NotFoundPage,
        }),
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);

/** Runs before the new page renders, so the page can still set a better title. */
let titledPath: string | undefined;

function updateTitle({ location, matches, initialized }: typeof router.state) {
  if (!initialized || location.pathname === titledPath) return;

  titledPath = location.pathname;
  setPageTitle(matches.at(-1)?.route.handle?.title);
}

setupAuth(router);
updateTitle(router.state);
router.subscribe(updateTitle);
