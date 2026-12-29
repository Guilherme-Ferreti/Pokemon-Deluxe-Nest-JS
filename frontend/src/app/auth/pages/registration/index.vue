<template>
  <AuthLayout>
    <form
      class="flex flex-col gap-6"
      @submit.prevent="form.submit"
    >
      <FieldGroup>
        <AuthFormHeader
          title="Create an account"
          description="Enter your details below to create your account"
        />
        <AppInput
          v-model="form.values.username"
          label="Username"
          type="text"
          name="username"
          :error-message="form.errors.username"
          :loading="form.isValidating('username')"
          placeholder="john_doe"
          required
          @update:model-value="form.clearError('username')"
          @blur="form.validate('username')"
        />
        <AppInput
          v-model="form.values.email"
          label="Email"
          type="email"
          name="email"
          :error-message="form.errors.email"
          :loading="form.isValidating('email')"
          placeholder="test@example.com"
          required
          @update:model-value="form.clearError('email')"
          @blur="form.validate('email')"
        />
        <AppInput
          v-model="form.values.password"
          label="Password"
          type="password"
          name="password"
          :error-message="form.errors.password"
          required
          @update:model-value="form.clearError('password')"
          @blur="form.validate('password')"
        />
        <AppInput
          v-model="form.values.passwordConfirmation"
          label="Confirm Password"
          type="password"
          name="passwordConfirmation"
          :error-message="form.errors.passwordConfirmation"
          required
          @update:model-value="form.clearError('passwordConfirmation')"
          @blur="form.validate('passwordConfirmation')"
        />
        <StarterSelect
          v-model="form.values.starter"
          :error-message="form.errors.starter"
          @update:model-value="form.clearError('starter')"
        />
        <AppButton
          type="submit"
          data-test="auth-form__register-button"
          :loading="form.isSubmitting"
          :disabled="form.hasErrors"
        >
          Create account
        </AppButton>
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
import AppButton from '@/shared/components/form/AppButton.vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import { FieldDescription, FieldGroup } from '@/shared/components/ui/field';
import AuthFormHeader from '../../components/AuthFormHeader.vue';
import { useRegistrationForm } from '../../composables/useRegistrationForm';
import AuthLayout from '../../layouts/AuthLayout.vue';
import StarterSelect from './StarterSelect.vue';

const form = useRegistrationForm();
</script>
