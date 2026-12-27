import { ref, type Ref } from 'vue';
import {
  ApiError,
  ApiValidationError,
  type ValidationErrors,
} from '@/shared/lib/api';

type Field<Values> = Extract<keyof Values, string>;

type FormOptions<Values, Result> = {
  initialValues: Values;
  submit: (values: Values) => Promise<Result>;
  onSuccess?: (result: Result) => unknown;
  validate?: (values: Partial<Values>) => Promise<unknown>;
  validateTogether?: Field<Values>[][];
  resetOnError?: Field<Values>[];
  failureMessage?: string;
};

export function useForm<Values extends object, Result = unknown>({
  initialValues,
  submit: sendForm,
  onSuccess,
  validate: sendValidation,
  validateTogether = [],
  resetOnError = [],
  failureMessage = 'Something went wrong. Please try again.',
}: FormOptions<Values, Result>) {
  type Name = Field<Values>;

  const values = ref({ ...initialValues }) as Ref<Values>;
  const errors = ref({}) as Ref<Partial<Record<Name, string>>>;
  const formError = ref<string>();
  const isSubmitting = ref(false);
  const latestValidations = new Map<Name, symbol>();
  const runningValidations = ref(new Map<Name, symbol>());

  function isValidating(field: Name) {
    return runningValidations.value.has(field);
  }

  function clearError(field: Name) {
    latestValidations.delete(field);
    delete errors.value[field];
  }

  function fieldsToValidate(field: Name) {
    const group = validateTogether.find((fields) => fields.includes(field));

    return group?.every((name) => values.value[name]) ? group : [field];
  }

  async function validate(field: Name) {
    if (!sendValidation || isSubmitting.value || !values.value[field]) return;

    const fields = fieldsToValidate(field);
    const validation = Symbol();
    const sent: Partial<Values> = {};
    let result: ValidationErrors = {};

    runningValidations.value.set(field, validation);

    for (const name of fields) {
      latestValidations.set(name, validation);
      sent[name] = values.value[name];
    }

    try {
      await sendValidation(sent);
    } catch (error) {
      if (!(error instanceof ApiValidationError)) return;

      result = error.errors;
    } finally {
      if (runningValidations.value.get(field) === validation) {
        runningValidations.value.delete(field);
      }
    }

    for (const name of fields) {
      if (latestValidations.get(name) === validation) {
        errors.value[name] = result[name]?.[0];
      }
    }
  }

  function showSubmitError(error: unknown) {
    if (error instanceof ApiValidationError) {
      for (const [name, messages] of Object.entries(error.errors)) {
        if (name in initialValues) {
          errors.value[name as Name] = messages?.[0];
        } else {
          formError.value ??= messages?.[0];
        }
      }

      for (const name of resetOnError) {
        values.value[name] = initialValues[name];
      }
    } else if (error instanceof ApiError && error.status === 429) {
      formError.value =
        'Too many attempts. Please wait a minute and try again.';
    } else {
      formError.value = failureMessage;
    }
  }

  async function submit() {
    if (isSubmitting.value) return;

    isSubmitting.value = true;
    latestValidations.clear();
    runningValidations.value.clear();
    errors.value = {};
    formError.value = undefined;

    try {
      let result: Result;

      try {
        result = await sendForm(values.value);
      } catch (error) {
        showSubmitError(error);
        return;
      }

      await onSuccess?.(result);
    } finally {
      isSubmitting.value = false;
    }
  }

  return {
    values,
    errors,
    formError,
    isSubmitting,
    isValidating,
    submit,
    validate,
    clearError,
  };
}
