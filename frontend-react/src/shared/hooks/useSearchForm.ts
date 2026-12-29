import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { toQuery } from '@/shared/lib/query';
import { useLiveState } from './useLiveState';
import { useSetQuery } from './useSetQuery';

const SEARCH_DELAY = 450;

/** The filters come from the URL, and keep their identity until it changes. */
export function useSearchForm<Filters extends { search: string }>(
  filters: Filters,
) {
  const setQuery = useSetQuery();
  const [values, setValues, getValues] = useLiveState(filters);
  const latestFilters = useRef(filters);
  const lastSubmit = useRef<Promise<void>>(undefined);

  function setValue<Name extends keyof Filters>(
    name: Name,
    value: Filters[Name],
  ) {
    setValues({ ...getValues(), [name]: value });
  }

  /** Changes in `values` that aren't rendered yet are sent too. */
  function submit(changes?: Partial<Filters>) {
    setValues({ ...getValues(), ...changes });

    lastSubmit.current = setQuery(toQuery(getValues()));
  }

  /** Closing a dialog calls this also after "Apply", which it must not undo. */
  async function discardChanges() {
    await lastSubmit.current;

    setValues(latestFilters.current);
  }

  useLayoutEffect(() => {
    latestFilters.current = filters;
    setValues(filters);
  }, [filters, setValues]);

  const submitSearch = useEffectEvent(() => submit());

  useEffect(() => {
    if (values.search === filters.search) return;

    const timeout = setTimeout(submitSearch, SEARCH_DELAY);

    return () => clearTimeout(timeout);
  }, [values.search, filters.search]);

  return {
    values,
    setValue,
    submit,
    discardChanges: () => void discardChanges(),
  };
}
