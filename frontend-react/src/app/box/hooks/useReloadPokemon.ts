import { createRequiredContext } from '@/shared/lib/required-context';

export const [ReloadPokemonContext, useReloadPokemon] = createRequiredContext<
  () => Promise<void>
>('The Pokémon is loaded by its page.');
