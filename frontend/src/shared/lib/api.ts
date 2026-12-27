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

async function apiRequest<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${import.meta.env.VITE_API_URL}${path}`, {
    ...init,
    credentials: 'include',
    headers: { Accept: 'application/json', ...init.headers },
  });

  if (response.status === 422) {
    const { message } = await response.json();

    throw new ApiValidationError(message);
  }

  if (!response.ok) {
    throw new ApiError(
      `${init.method} ${path} failed with status ${response.status}.`,
      response.status,
    );
  }

  if (response.status === 204) return undefined as T;

  return response.json();
}

export const apiGet = <T>(path: string) =>
  apiRequest<T>(path, { method: 'GET' });

export const apiPost = <T>(path: string, data: unknown) =>
  apiRequest<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
