import { toast } from 'vue-sonner';
import { useForm } from '@/shared/composables/useForm';
import { apiPost } from '@/shared/lib/api';

export function useCatchPokemonForm(
  incubatorIndex: number,
  onCaught: () => unknown,
) {
  return useForm<{ pokeballId: string }, { name: string }>({
    initialValues: { pokeballId: '' },
    submit: (values) =>
      apiPost(`/nursery/incubators/${incubatorIndex}/catch-pokemon`, values),
    onSuccess: ({ name }) => {
      toast.success('Congratulations!', { description: `You caught ${name}!` });

      return onCaught();
    },
  });
}
