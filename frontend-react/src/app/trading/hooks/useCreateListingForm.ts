import { toast } from 'sonner';
import { setSessionMoney } from '@/app/auth/lib/session';
import { useForm } from '@/shared/hooks/useForm';
import { apiPost } from '@/shared/lib/api';
import type { PokemonToList } from '../types/trade';

type CreatedListing = { id: string; money: number };

export function useCreateListingForm(
  { id, name }: Pick<PokemonToList, 'id' | 'name'>,
  { onListed }: { onListed: () => unknown },
) {
  const form = useForm<{ lookingFor: string }, CreatedListing>({
    initialValues: { lookingFor: '' },
    submit: ({ lookingFor }) =>
      apiPost('/trading/listings', { pokemonId: id, lookingFor }),
    onSuccess: ({ money }) => {
      setSessionMoney(money);

      toast.success('Listed', {
        description: `${name} is on the trade market.`,
      });

      form.setValue('lookingFor', '');

      return onListed();
    },
  });

  return form;
}
