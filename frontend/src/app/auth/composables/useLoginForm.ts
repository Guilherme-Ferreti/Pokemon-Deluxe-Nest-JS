import { useRouter } from 'vue-router';
import { useForm } from '@/shared/composables/useForm';
import { apiPost } from '@/shared/lib/api';
import type { SessionUser } from '../types/session';
import { useSession } from './useSession';

type LoginValues = {
  email: string;
  password: string;
  remember: boolean;
};

export function useLoginForm() {
  const router = useRouter();
  const session = useSession();

  const { clearError, ...form } = useForm<LoginValues, SessionUser>({
    initialValues: {
      email: 'test@example.com',
      password: 'password',
      remember: true,
    },
    submit: (values) => apiPost('/auth/login', values),
    onSuccess: (user) => {
      session.setSessionUser(user);

      return router.push({ name: 'home' });
    },
    resetOnError: ['password'],
  });

  function clearCredentialErrors() {
    clearError('email');
    clearError('password');
  }

  return { ...form, clearCredentialErrors };
}
