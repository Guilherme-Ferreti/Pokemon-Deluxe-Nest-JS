import { Link } from 'react-router';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppCheckbox } from '@/shared/components/form/AppCheckbox';
import { AppInput } from '@/shared/components/form/AppInput';
import { FieldDescription, FieldGroup } from '@/shared/components/ui/field';
import { routes } from '@/shared/lib/routes';
import { AuthFormHeader } from '../../components/AuthFormHeader';
import { useLoginForm } from '../../hooks/useLoginForm';
import { AuthLayout } from '../../layouts/AuthLayout';

export function LoginPage() {
  const form = useLoginForm();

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
            title="Login to your account"
            description="Enter your email below to login to your account"
          />
          <AppInput
            value={form.values.email}
            onValueChange={(value) => form.setCredential('email', value)}
            label="Email"
            type="email"
            name="email"
            errorMessage={form.errors.email}
            placeholder="test@example.com"
            required
          />
          <AppInput
            value={form.values.password}
            onValueChange={(value) => form.setCredential('password', value)}
            label="Password"
            type="password"
            name="password"
            errorMessage={form.errors.password}
            required
          />
          <div className="flex justify-between gap-2">
            <AppCheckbox
              className="w-fit"
              checked={form.values.remember}
              onCheckedChange={(value) => form.setValue('remember', value)}
              label="Remember me"
              name="remember"
            />
            <FieldDescription>
              <a href="#">Forgot password?</a>
            </FieldDescription>
          </div>
          <AppButton
            type="submit"
            data-test="auth-form__login-button"
            loading={form.isSubmitting}
            disabled={form.hasErrors}
          >
            Login
          </AppButton>
          <FieldDescription className="text-center">
            Don't have an account?{' '}
            <Link to={routes.registration()}>Sign up</Link>
          </FieldDescription>
        </FieldGroup>
      </form>
    </AuthLayout>
  );
}
