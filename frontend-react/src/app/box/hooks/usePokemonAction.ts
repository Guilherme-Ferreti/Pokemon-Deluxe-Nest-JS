import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { useReloadPokemon } from './useReloadPokemon';

type PokemonActionOptions<Input, Result> = {
  send: (input: Input) => Promise<Result>;
  onSuccess: (result: Result, input: Input) => unknown;
};

export function usePokemonAction<Input = void, Result = void>({
  send,
  onSuccess,
}: PokemonActionOptions<Input, Result>) {
  const reloadPokemon = useReloadPokemon();
  const { running, run } = useRunningAction<'action'>(reloadPokemon);

  return {
    isRunning: running !== undefined,
    run: (input: Input) =>
      run('action', async () => {
        onSuccess(await send(input), input);

        await reloadPokemon();
      }),
  };
}
