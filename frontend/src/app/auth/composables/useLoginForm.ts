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

const emptyValues: LoginValues = {
  email: '',
  password: '',
  remember: false,
};

const devValues: LoginValues = {
  email: 'test@example.com',
  password: 'password',
  remember: true,
};

export function useLoginForm() {
  const router = useRouter();
  const session = useSession();

  const form = useForm<LoginValues, SessionUser>({
    initialValues: import.meta.env.DEV ? devValues : emptyValues,
    submit: (values) => apiPost('/auth/login', values),
    onSuccess: (user) => {
      session.setSessionUser(user);

      return router.push({ name: 'dashboard' });
    },
    resetOnError: ['password'],
  });

  function clearCredentialErrors() {
    form.clearError('email');
    form.clearError('password');
  }

  return Object.assign(form, { clearCredentialErrors });
}
