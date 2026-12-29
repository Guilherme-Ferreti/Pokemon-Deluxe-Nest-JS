import { Link } from 'react-router';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppInput } from '@/shared/components/form/AppInput';
import { FieldDescription, FieldGroup } from '@/shared/components/ui/field';
import { AuthFormHeader } from '../../components/AuthFormHeader';
import { useRegistrationForm } from '../../hooks/useRegistrationForm';
import { AuthLayout } from '../../layouts/AuthLayout';
import { StarterSelect } from './StarterSelect';
import { routes } from '@/shared/lib/routes';

export function RegistrationPage() {
  const form = useRegistrationForm();

  return (
    <AuthLayout>
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          form.submit();
        }}
      >
        <FieldGroup>
          <AuthFormHeader
            title="Create an account"
            description="Enter your details below to create your account"
          />
          <AppInput
            value={form.values.name}
            onValueChange={(value) => form.changeValue('name', value)}
            label="Name"
            type="text"
            name="name"
            errorMessage={form.errors.name}
            loading={form.isValidating('name')}
            placeholder="John Doe"
            required
            onBlur={() => form.validate('name')}
          />
          <AppInput
            value={form.values.email}
            onValueChange={(value) => form.changeValue('email', value)}
            label="Email"
            type="email"
            name="email"
            errorMessage={form.errors.email}
            loading={form.isValidating('email')}
            placeholder="test@example.com"
            required
            onBlur={() => form.validate('email')}
          />
          <AppInput
            value={form.values.password}
            onValueChange={(value) => form.changeValue('password', value)}
            label="Password"
            type="password"
            name="password"
            errorMessage={form.errors.password}
            required
            onBlur={() => form.validate('password')}
          />
          <AppInput
            value={form.values.passwordConfirmation}
            onValueChange={(value) =>
              form.changeValue('passwordConfirmation', value)
            }
            label="Confirm Password"
            type="password"
            name="passwordConfirmation"
            errorMessage={form.errors.passwordConfirmation}
            required
            onBlur={() => form.validate('passwordConfirmation')}
          />
          <StarterSelect
            value={form.values.starter}
            onValueChange={(value) => form.changeValue('starter', value)}
            errorMessage={form.errors.starter}
          />
          <AppButton
            type="submit"
            data-test="auth-form__register-button"
            loading={form.isSubmitting}
            disabled={form.hasErrors}
          >
            Create account
          </AppButton>
          <FieldDescription className="text-center">
            Already have an account? <Link to={routes.login()}>Log in</Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
