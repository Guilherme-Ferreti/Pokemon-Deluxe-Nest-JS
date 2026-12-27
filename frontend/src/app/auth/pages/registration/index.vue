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
          v-model="values.name"
          label="Name"
          type="text"
          name="name"
          :error-message="errors.name"
          :loading="isValidating('name')"
          placeholder="John Doe"
          required
          @update:model-value="clearError('name')"
          @blur="validate('name')"
        />
        <AppInput
          v-model="values.email"
          label="Email"
          type="email"
          name="email"
          :error-message="errors.email"
          :loading="isValidating('email')"
          placeholder="test@example.com"
          required
          @update:model-value="clearError('email')"
          @blur="validate('email')"
        />
        <AppInput
          v-model="values.password"
          label="Password"
          type="password"
          name="password"
          :error-message="errors.password"
          required
          @update:model-value="clearError('password')"
          @blur="validate('password')"
        />
        <AppInput
          v-model="values.passwordConfirmation"
          label="Confirm Password"
          type="password"
          name="passwordConfirmation"
          :error-message="errors.passwordConfirmation"
          required
          @update:model-value="clearError('passwordConfirmation')"
          @blur="validate('passwordConfirmation')"
        />
        <StarterSelect
          v-model="values.starter"
          :error-message="errors.starter"
          @update:model-value="clearError('starter')"
        />
        <Button
          type="submit"
          data-test="auth-form__register-button"
          :disabled="isSubmitting || hasErrors"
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
import { FieldDescription, FieldGroup } from '@/shared/components/ui/field';
import { Spinner } from '@/shared/components/ui/spinner';
import AuthFormHeader from '../../components/AuthFormHeader.vue';
import { useRegistrationForm } from '../../composables/useRegistrationForm';
import AuthLayout from '../../layouts/AuthLayout.vue';
import StarterSelect from './StarterSelect.vue';

const {
  values,
  errors,
  hasErrors,
  isSubmitting,
  isValidating,
  submit,
  validate,
  clearError,
} = useRegistrationForm();
</script>
