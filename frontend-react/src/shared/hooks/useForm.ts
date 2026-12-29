import { useRef } from 'react';
import { toast } from 'sonner';
import { ApiValidationError, type ValidationErrors } from '@/shared/lib/api';
import { useLiveState } from './useLiveState';

type Field<Values> = Extract<keyof Values, string>;

type FormOptions<Values, Result> = {
  initialValues: Values;
  submit: (values: Values) => Promise<Result>;
  onSuccess?: (result: Result, values: Values) => unknown;
  validate?: (values: Partial<Values>) => Promise<unknown>;
  validateTogether?: Field<Values>[][];
  resetOnError?: Field<Values>[];
};

export function useForm<Values extends object, Result = unknown>({
  initialValues,
  submit: sendForm,
  onSuccess,
  validate: sendValidation,
  validateTogether = [],
  resetOnError = [],
}: FormOptions<Values, Result>) {
  type Name = Field<Values>;
  type Errors = Partial<Record<Name, string>>;

  const [values, setValues, getValues] = useLiveState<Values>(initialValues);
  const [errors, setErrors, getErrors] = useLiveState<Errors>({});
  const [isSubmitting, setIsSubmitting, getIsSubmitting] = useLiveState(false);
  const latestValidations = useRef(new Map<Name, symbol>());
  const [runningValidations, setRunningValidations, getRunningValidations] =
    useLiveState<ReadonlyMap<Name, symbol>>(new Map());

  function setValue<N extends Name>(field: N, value: Values[N]) {
    setValues({ ...getValues(), [field]: value });
  }

  function clearError(field: Name) {
    latestValidations.current.delete(field);
    setErrors({ ...getErrors(), [field]: undefined });
  }

  function fieldsToValidate(field: Name) {
    const group = validateTogether.find((fields) => fields.includes(field));

    return group?.every((name) => getValues()[name]) ? group : [field];
  }

  function startValidation(field: Name, validation: symbol) {
    setRunningValidations(
      new Map(getRunningValidations()).set(field, validation),
    );
  }

  function endValidation(field: Name, validation: symbol) {
    const running = new Map(getRunningValidations());

    if (running.get(field) !== validation) return;

    running.delete(field);
    setRunningValidations(running);
  }

  async function validate(field: Name) {
    if (!sendValidation || getIsSubmitting() || !getValues()[field]) return;

    const fields = fieldsToValidate(field);
    const validation = Symbol();
    const sent: Partial<Values> = {};
    let result: ValidationErrors = {};

    startValidation(field, validation);

    for (const name of fields) {
      latestValidations.current.set(name, validation);
      sent[name] = getValues()[name];
    }

    try {
      await sendValidation(sent);
    } catch (error) {
      if (!(error instanceof ApiValidationError)) return;

      result = error.errors;
    } finally {
      endValidation(field, validation);
    }

    const newErrors = { ...getErrors() };

    for (const name of fields) {
      if (latestValidations.current.get(name) === validation) {
        newErrors[name] = result[name]?.[0];
      }
    }

    setErrors(newErrors);
  }

  function showValidationErrors(validationErrors: ValidationErrors) {
    const newErrors: Errors = {};
    let otherError: string | undefined;

    for (const [name, messages] of Object.entries(validationErrors)) {
      if (name in initialValues) {
        newErrors[name as Name] = messages?.[0];
      } else {
        otherError ??= messages?.[0];
      }
    }

    setErrors(newErrors);

    if (otherError) {
      toast.error('Oops! Something went wrong', {
        id: 'form-error',
        description: otherError,
      });
    }

    for (const name of resetOnError) setValue(name, initialValues[name]);
  }

  async function submit() {
    if (getIsSubmitting()) return;

    const sent = getValues();

    setIsSubmitting(true);
    latestValidations.current.clear();
    setRunningValidations(new Map());
    setErrors({});

    try {
      let result: Result;

      try {
        result = await sendForm(sent);
      } catch (error) {
        if (error instanceof ApiValidationError) {
          showValidationErrors(error.errors);
        }

        return;
      }

      await onSuccess?.(result, sent);
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    values,
    errors,
    hasErrors: Object.values(errors).some(Boolean),
    isSubmitting,
    isValidating: (field: Name) => runningValidations.has(field),
    setValue,
    submit,
    validate,
    clearError,
  };
}
