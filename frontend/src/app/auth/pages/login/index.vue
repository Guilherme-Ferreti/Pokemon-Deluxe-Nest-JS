<template>
  <AuthLayout>
    <form
      class="flex flex-col gap-6"
      @submit.prevent="submit"
    >
      <FieldGroup>
        <AuthFormHeader
          title="Login to your account"
          description="Enter your email below to login to your account"
        />
        <AppInput
          v-model="values.email"
          label="Email"
          type="email"
          name="email"
          :error-message="errors.email"
          placeholder="test@example.com"
          required
          @update:model-value="clearCredentialErrors"
        />
        <AppInput
          v-model="values.password"
          label="Password"
          type="password"
          name="password"
          :error-message="errors.password"
          required
          @update:model-value="clearCredentialErrors"
        />
        <div class="flex justify-between gap-2">
          <AppCheckbox
            v-model="values.remember"
            label="Remember me"
            name="remember"
            class="w-fit"
          />
          <FieldDescription>
            <a href="#">Forgot password?</a>
          </FieldDescription>
        </div>
        <Button
          type="submit"
          data-test="auth-form__login-button"
          :disabled="isSubmitting || hasErrors"
        >
          <Spinner v-if="isSubmitting" />
          Login
        </Button>
        <FieldDescription class="text-center">
          Don't have an account?
          <RouterLink :to="{ name: 'registration' }">Sign up</RouterLink>
        </FieldDescription>
      </FieldGroup>
    </form>
  </AuthLayout>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router';
import AppCheckbox from '@/shared/components/form/AppCheckbox.vue';
import AppInput from '@/shared/components/form/AppInput.vue';
import { Button } from '@/shared/components/ui/button';
import { FieldDescription, FieldGroup } from '@/shared/components/ui/field';
import { Spinner } from '@/shared/components/ui/spinner';
import AuthFormHeader from '../../components/AuthFormHeader.vue';
import { useLoginForm } from '../../composables/useLoginForm';
import AuthLayout from '../../layouts/AuthLayout.vue';

const {
  values,
  errors,
  hasErrors,
  isSubmitting,
  submit,
  clearCredentialErrors,
} = useLoginForm();
</script>
