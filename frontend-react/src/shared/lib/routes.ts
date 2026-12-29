import { toSearch } from './query';

const withQuery = (path: string, query: Record<string, string> = {}) =>
  `${path}${toSearch(query)}`;

/** The paths of the pages, for links and navigation. */
export const routes = {
  home: () => '/',
  login: () => '/login',
  registration: () => '/registration',
  dashboard: () => '/dashboard',
  explore: () => '/explore',
  exploreArea: (area: string) => `/explore/${encodeURIComponent(area)}`,
  trainers: () => '/trainers',
  gyms: (query?: { region: string }) => withQuery('/gyms', query),
  party: () => '/party',
  box: () => '/box',
  boxPokemon: (id: string) => `/box/${encodeURIComponent(id)}`,
  battle: () => '/battle',
  nursery: () => '/nursery',
  inventory: () => '/inventory',
  shop: (query?: { tab: string }) => withQuery('/shop', query),
  trading: () => '/trading',
  myTrades: (query?: { tab: string }) => withQuery('/trading/mine', query),
  tradeListing: (id: string) => `/trading/listings/${encodeURIComponent(id)}`,
  battleTower: () => '/battle-tower',
  missions: () => '/missions',
  players: () => '/players',
  player: (id: string) => `/players/${encodeURIComponent(id)}`,
  pokedex: () => '/pokedex',
  pokedexSpecies: (slug: string) => `/pokedex/${encodeURIComponent(slug)}`,
  attackdex: () => '/attackdex',
};
