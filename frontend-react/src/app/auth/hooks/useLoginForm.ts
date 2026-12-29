import { useNavigate } from 'react-router';
import { useForm } from '@/shared/hooks/useForm';
import { apiPost } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';
import { setSessionUser } from '../lib/session';
import type { SessionUser } from '../types/session';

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
  const navigate = useNavigate();

  const form = useForm<LoginValues, SessionUser>({
    initialValues: import.meta.env.DEV ? devValues : emptyValues,
    submit: (values) => apiPost('/auth/login', values),
    onSuccess: (user) => {
      setSessionUser(user);

      return navigate(routes.dashboard());
    },
    resetOnError: ['password'],
  });

  /** The API doesn't say which of the two is wrong. */
  function setCredential(name: 'email' | 'password', value: string) {
    form.setValue(name, value);
    form.clearError('email');
    form.clearError('password');
  }

  return { ...form, setCredential };
}
