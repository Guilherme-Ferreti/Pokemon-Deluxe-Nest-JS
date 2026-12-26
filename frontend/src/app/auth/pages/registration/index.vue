<template>
  <AuthLayout>
    <!-- TODO: submit to the API and show its validation errors. -->
    <form
      class="flex flex-col gap-6"
      @submit.prevent
    >
      <FieldGroup>
        <AuthFormHeader
          title="Create an account"
          description="Enter your details below to create your account"
        />
        <AppInput
          label="Name"
          type="text"
          name="name"
          placeholder="John Doe"
          required
        />
        <AppInput
          label="Email"
          type="email"
          name="email"
          placeholder="test@example.com"
          required
        />
        <AppInput
          label="Password"
          type="password"
          name="password"
          required
        />
        <AppInput
          label="Confirm Password"
          type="password"
          name="passwordConfirmation"
          required
        />
        <StarterSelect />
        <Button
          type="submit"
          data-test="auth-form__register-button"
        >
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
import AuthFormHeader from '../../components/AuthFormHeader.vue';
import AuthLayout from '../../layouts/AuthLayout.vue';
import StarterSelect from './StarterSelect.vue';
</script>
