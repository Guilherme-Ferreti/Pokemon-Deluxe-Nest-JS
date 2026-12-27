<template>
  <AuthLayout>
    <form
      class="flex flex-col gap-6"
      @submit.prevent="form.submit"
    >
      <FieldGroup>
        <AuthFormHeader
          title="Login to your account"
          description="Enter your email below to login to your account"
        />
        <AppInput
          v-model="form.values.email"
          label="Email"
          type="email"
          name="email"
          :error-message="form.errors.email"
          placeholder="test@example.com"
          required
          @update:model-value="form.clearCredentialErrors"
        />
        <AppInput
          v-model="form.values.password"
          label="Password"
          type="password"
          name="password"
          :error-message="form.errors.password"
          required
          @update:model-value="form.clearCredentialErrors"
        />
        <div class="flex justify-between gap-2">
          <AppCheckbox
            v-model="form.values.remember"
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
          :disabled="form.isSubmitting || form.hasErrors"
        >
          <Spinner v-if="form.isSubmitting" />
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

const form = useLoginForm();
</script>
