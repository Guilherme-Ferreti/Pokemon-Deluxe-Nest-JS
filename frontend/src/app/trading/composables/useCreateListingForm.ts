import { toast } from 'vue-sonner';
import { useSession } from '@/app/auth/composables/useSession';
import { useForm } from '@/shared/composables/useForm';
import { apiPost } from '@/shared/lib/api';
import type { PokemonToList } from '../types/trade';

type CreatedListing = { id: string; money: number };

export function useCreateListingForm(
  pokemon: () => Pick<PokemonToList, 'id' | 'name'>,
  { onListed }: { onListed: () => unknown },
) {
  const session = useSession();

  const form = useForm<{ lookingFor: string }, CreatedListing>({
    initialValues: { lookingFor: '' },
    submit: ({ lookingFor }) =>
      apiPost('/trading/listings', { pokemonId: pokemon().id, lookingFor }),
    onSuccess: ({ money }) => {
      if (session.user) session.setSessionUser({ ...session.user, money });

      toast.success('Listed', {
        description: `${pokemon().name} is on the trade market.`,
      });

      form.values.lookingFor = '';

      return onListed();
    },
  });

  return form;
}
