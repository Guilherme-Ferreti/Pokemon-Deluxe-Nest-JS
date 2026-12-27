import { useRouter } from 'vue-router';
import { useForm } from '@/shared/composables/useForm';
import { apiPost } from '@/shared/lib/api';

type LoginValues = {
  email: string;
  password: string;
  remember: boolean;
};

export function useLoginForm() {
  const router = useRouter();

  const { clearError, ...form } = useForm<LoginValues>({
    initialValues: {
      email: 'test@example.com',
      password: 'password',
      remember: true,
    },
    submit: (values) => apiPost('/auth/login', values),
    onSuccess: () => router.push({ name: 'home' }),
    resetOnError: ['password'],
  });

  function clearCredentialErrors() {
    clearError('email');
    clearError('password');
  }

  return { ...form, clearCredentialErrors };
}
