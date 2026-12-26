import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import {
  ApiValidationError,
  apiPost,
  type ValidationErrors,
} from '@/shared/lib/api';

type RegistrationForm = {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
  starter?: string;
};

export function useRegistrationForm() {
  const router = useRouter();

  const form = reactive<RegistrationForm>({
    name: '',
    email: '',
    password: '',
    passwordConfirmation: '',
    starter: undefined,
  });
  const errors = ref<ValidationErrors>({});
  const hasFailed = ref(false);
  const isSubmitting = ref(false);

  async function submit() {
    if (isSubmitting.value) return;

    isSubmitting.value = true;
    errors.value = {};
    hasFailed.value = false;

    try {
      await apiPost('/auth/register', form);
      await router.push({ name: 'home' });
    } catch (error) {
      if (error instanceof ApiValidationError) {
        errors.value = error.errors;
        form.password = '';
        form.passwordConfirmation = '';
      } else {
        hasFailed.value = true;
      }
    } finally {
      isSubmitting.value = false;
    }
  }

  return { form, errors, hasFailed, isSubmitting, submit };
}
