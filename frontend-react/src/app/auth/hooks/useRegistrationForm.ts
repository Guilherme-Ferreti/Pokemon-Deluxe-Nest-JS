import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useForm } from '@/shared/hooks/useForm';
import { apiPost } from '@/shared/lib/api';
import { routes } from '@/shared/lib/routes';

type RegistrationValues = {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  starter?: string;
};

const initialValues: RegistrationValues = {
  name: '',
  email: '',
  password: '',
  passwordConfirmation: '',
  starter: undefined,
};

export function useRegistrationForm() {
  const navigate = useNavigate();

  const form = useForm<RegistrationValues>({
    initialValues,
    submit: (values) => apiPost('/auth/register', values),
    onSuccess: async () => {
      await navigate(routes.login());

      toast.success('Registration successful', {
        description:
          'Your account has been created. Please log in to continue.',
      });
    },
    validate: (values) => apiPost('/auth/register/validate', values),
    validateTogether: [['password', 'passwordConfirmation']],
  });

  function changeValue(name: keyof RegistrationValues, value: string) {
    form.setValue(name, value);
    form.clearError(name);
  }

  return { ...form, changeValue };
}
