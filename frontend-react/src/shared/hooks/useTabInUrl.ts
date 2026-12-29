import { useSearchParams } from 'react-router';
import { parseOption } from '@/shared/lib/query';
import { useSetQuery } from './useSetQuery';

export function useTabInUrl<T extends string>(
  labels: Record<T, string>,
  defaultTab: T,
  name = 'tab',
) {
  const [searchParams] = useSearchParams();
  const setQuery = useSetQuery();

  /** Takes any text, because that's what the tabs give. */
  function setTab(tab: string) {
    void setQuery(
      { ...Object.fromEntries(searchParams), [name]: tab },
      { replace: true },
    );
  }

  return [
    parseOption(searchParams.get(name), labels, defaultTab),
    setTab,
  ] as const;
}
