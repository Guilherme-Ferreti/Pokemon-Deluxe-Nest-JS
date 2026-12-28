import { inject, provide, type InjectionKey } from 'vue';
import { useRoute } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import type { PokemonDetails } from '../types/pokemon-details';

const reloadKey: InjectionKey<() => Promise<void>> = Symbol('reload-pokemon');

/** Loads the Pokémon of the page, and lets the components in it reload it. */
export function usePokemonDetails() {
  const route = useRoute();

  const pokemon = useApiData<PokemonDetails>(
    () => `/box/${encodeURIComponent(String(route.params.pokemonId))}`,
  );

  provide(reloadKey, pokemon.reload);

  return pokemon;
}

export function useReloadPokemon() {
  const reload = inject(reloadKey);

  if (!reload) throw new Error('The Pokémon is loaded by its page.');

  return reload;
}
