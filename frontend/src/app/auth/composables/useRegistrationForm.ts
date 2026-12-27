import { useRouter } from 'vue-router';
import { useForm } from '@/shared/composables/useForm';
import { apiPost } from '@/shared/lib/api';

type RegistrationValues = {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  starter?: string;
};

export function useRegistrationForm() {
  const router = useRouter();

  return useForm<RegistrationValues>({
    initialValues: {
      name: '',
      email: '',
      password: '',
      passwordConfirmation: '',
      starter: undefined,
    },
    submit: (values) => apiPost('/auth/register', values),
    onSuccess: () => router.push({ name: 'home' }),
    validate: (values) => apiPost('/auth/register/validate', values),
    validateTogether: [['password', 'passwordConfirmation']],
    resetOnError: ['password', 'passwordConfirmation'],
    failureMessage: 'Your account could not be created. Please try again.',
  });
}
