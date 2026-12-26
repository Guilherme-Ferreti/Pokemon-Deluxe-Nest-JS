<template>
  <AuthLayout>
    <form
      class="flex flex-col gap-6"
      @submit.prevent="submit"
    >
      <FieldGroup>
        <AuthFormHeader
          title="Create an account"
          description="Enter your details below to create your account"
        />
        <AppInput
          v-model="form.name"
          label="Name"
          type="text"
          name="name"
          :error-message="errors.name?.[0]"
          placeholder="John Doe"
          required
        />
        <AppInput
          v-model="form.email"
          label="Email"
          type="email"
          name="email"
          :error-message="errors.email?.[0]"
          placeholder="test@example.com"
          required
        />
        <AppInput
          v-model="form.password"
          label="Password"
          type="password"
          name="password"
          :error-message="errors.password?.[0]"
          required
        />
        <AppInput
          v-model="form.passwordConfirmation"
          label="Confirm Password"
          type="password"
          name="passwordConfirmation"
          :error-message="errors.passwordConfirmation?.[0]"
          required
        />
        <StarterSelect
          v-model="form.starter"
          :error-message="errors.starter?.[0]"
        />
        <FieldError
          v-if="hasFailed"
          data-test="auth-form__error"
        >
          Your account could not be created. Please try again.
        </FieldError>
        <Button
          type="submit"
          data-test="auth-form__register-button"
          :disabled="isSubmitting"
        >
          <Spinner v-if="isSubmitting" />
          Create account
        </Button>
        <FieldDescription class="text-center">
          Already have an account?
          <RouterLink to="/login">Log in</RouterLink>
        </FieldDescription>
      </FieldGroup>
    </form>
  </AuthLayout>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import AppInput from '@/shared/components/form/AppInput.vue';
import { Button } from '@/shared/components/ui/button';
import {
  FieldDescription,
  FieldError,
  FieldGroup,
} from '@/shared/components/ui/field';
import { Spinner } from '@/shared/components/ui/spinner';
import AuthFormHeader from '../../components/AuthFormHeader.vue';
import { useRegistrationForm } from '../../composables/useRegistrationForm';
import AuthLayout from '../../layouts/AuthLayout.vue';
import StarterSelect from './StarterSelect.vue';

const { form, errors, hasFailed, isSubmitting, submit } = useRegistrationForm();
</script>
