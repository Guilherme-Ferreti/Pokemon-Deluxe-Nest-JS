import { createContext, useContext } from 'react';

/** A context for what a page provides, with the hook that reads it. */
export function createRequiredContext<T>(missingMessage: string) {
  const Context = createContext<T | null>(null);

  function useRequiredContext(): T {
    const value = useContext(Context);

    if (value === null) throw new Error(missingMessage);

    return value;
  }

  return [Context, useRequiredContext] as const;
}
