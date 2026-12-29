import { useCallback, useRef, useState } from 'react';

/**
 * State for async code. The last function reads the latest value, where the
 * first one is the value of the render that the code belongs to.
 */
export function useLiveState<T>(initialValue: T | (() => T)) {
  const [value, setValue] = useState(initialValue);
  const latest = useRef(value);

  const set = useCallback((newValue: T) => {
    latest.current = newValue;
    setValue(() => newValue);
  }, []);

  const get = useCallback(() => latest.current, []);

  return [value, set, get] as const;
}
