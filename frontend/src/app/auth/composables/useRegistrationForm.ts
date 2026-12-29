import { useRouter } from 'vue-router';
import { toast } from 'vue-sonner';
import { useForm } from '@/shared/composables/useForm';
import { apiPost } from '@/shared/lib/api';

type RegistrationValues = {
  username: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  starter?: string;
};

export function useRegistrationForm() {
  const router = useRouter();

  return useForm<RegistrationValues>({
    initialValues: {
      username: '',
      email: '',
      password: '',
      passwordConfirmation: '',
      starter: undefined,
    },
    submit: (values) => apiPost('/auth/register', values),
    onSuccess: async () => {
      await router.push({ name: 'login' });

      toast.success('Registration successful', {
        description:
          'Your account has been created. Please log in to continue.',
      });
    },
    validate: (values) => apiPost('/auth/register/validate', values),
    validateTogether: [['password', 'passwordConfirmation']],
  });
}
