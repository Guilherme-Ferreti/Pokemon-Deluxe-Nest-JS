import { reactive, ref } from 'vue';
import { ApiConflictError } from '@/shared/lib/api';
import { useReloadPokemon } from './usePokemonDetails';

type PokemonActionOptions<Input, Result> = {
  send: (input: Input) => Promise<Result>;
  onSuccess: (result: Result, input: Input) => unknown;
};

/** Sends a change to the Pokémon, then shows its current state. */
export function usePokemonAction<Input = void, Result = void>({
  send,
  onSuccess,
}: PokemonActionOptions<Input, Result>) {
  const reloadPokemon = useReloadPokemon();
  const isRunning = ref(false);

  async function run(input: Input) {
    if (isRunning.value) return;

    isRunning.value = true;

    try {
      const result = await send(input);

      onSuccess(result, input);
      await reloadPokemon();
    } catch (error) {
      if (error instanceof ApiConflictError) await reloadPokemon();
    } finally {
      isRunning.value = false;
    }
  }

  return reactive({ isRunning, run });
}
