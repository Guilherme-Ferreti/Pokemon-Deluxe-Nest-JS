import { toast } from 'vue-sonner';
import { useSession } from '@/app/auth/composables/useSession';
import router from '@/router';

export type ValidationErrors = Record<string, string[] | undefined>;

export class ApiValidationError extends Error {
  constructor(readonly errors: ValidationErrors) {
    super('The API rejected the submitted data.');
    this.name = 'ApiValidationError';
  }
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export class ApiConflictError extends ApiError {
  constructor(message: string) {
    super(message, 409);
    this.name = 'ApiConflictError';
  }
}

let sentChanges = 0;

/** Tells whether the player did something since a previous count. */
export const countSentChanges = () => sentChanges;

async function sendRequest<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { Accept: 'application/json', ...init.headers },
  });

  if (response.status === 422) {
    const { message } = await response.json();

    throw new ApiValidationError(message);
  }

  if (response.status === 409) {
    const { message } = await response.json();

    throw new ApiConflictError(message);
  }

  if (!response.ok) {
    throw new ApiError(
      `${init.method} ${path} failed with status ${response.status}.`,
      response.status,
    );
  }

  if (init.method !== 'GET') sentChanges++;

  if (response.status === 204) return undefined as T;

  return response.json();
}

function showErrorToast(error: unknown) {
  if (error instanceof ApiError && error.status === 429) {
    toast.error('Too many attempts', {
      id: 'api-rate-limit-error',
      description: 'Please wait a minute and try again.',
    });
  } else if (error instanceof ApiConflictError) {
    toast.error('Oops! Something went wrong', {
      id: 'api-conflict-error',
      description: error.message,
    });
  } else if (error instanceof TypeError) {
    toast.error('Network error', {
      id: 'api-network-error',
      description: 'Please check your internet connection and try again.',
    });
  } else {
    toast.error('Oops! Something went wrong', {
      id: 'api-error',
      description:
        "We couldn't complete your request. Please try again in a moment.",
    });
  }
}

function isMissingResource(error: unknown, init: RequestInit) {
  return (
    init.method === 'GET' && error instanceof ApiError && error.status === 404
  );
}

async function handleUnauthenticated() {
  const session = useSession();

  session.setSessionUser(null);

  await router.push({ name: 'login' });

  toast.warning("You're not logged in", {
    id: 'unauthenticated',
    description: 'Your session has ended. Please log in to continue.',
  });
}

async function apiRequest<T>(
  path: string,
  init: RequestInit,
  { isSilent = false } = {},
): Promise<T> {
  try {
    return await sendRequest<T>(path, init);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      void handleUnauthenticated();
    } else if (
      !isSilent &&
      !(error instanceof ApiValidationError) &&
      !isMissingResource(error, init)
    ) {
      showErrorToast(error);
    }

    throw error;
  }
}

/** `isSilent` is for background requests: their errors show no toast. */
export const apiGet = <T>(path: string, options?: { isSilent?: boolean }) =>
  apiRequest<T>(path, { method: 'GET' }, options);

const jsonRequest = (method: string, data: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
});

export const apiPost = <T>(path: string, data: unknown) =>
  apiRequest<T>(path, jsonRequest('POST', data));

export const apiPut = <T>(path: string, data: unknown) =>
  apiRequest<T>(path, jsonRequest('PUT', data));

export const apiDelete = <T>(path: string) =>
  apiRequest<T>(path, { method: 'DELETE' });
