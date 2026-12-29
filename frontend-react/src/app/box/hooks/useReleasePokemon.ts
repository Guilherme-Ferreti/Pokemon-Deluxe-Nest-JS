import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiDelete } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';
import type { PokemonDetails } from '../types/pokemon-details';
import { useReloadPokemon } from './useReloadPokemon';

export function useReleasePokemon() {
  const navigate = useNavigate();
  const { running, run } = useRunningAction<'release'>(useReloadPokemon());

  const release = ({ id, name }: Pick<PokemonDetails, 'id' | 'name'>) =>
    run('release', async () => {
      await apiDelete(`/box/${id}`);

      toast.success('Released', { description: `${name} was released.` });

      await navigate(routes.box());
    });

  return { isReleasing: running !== undefined, release };
}
