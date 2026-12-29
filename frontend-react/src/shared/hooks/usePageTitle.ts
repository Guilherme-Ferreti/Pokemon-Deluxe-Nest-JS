import { useEffect } from 'react';
import { setPageTitle } from '@/shared/lib/page-title';

/** Replaces the title of the route, once there's a better one. */
export function usePageTitle(title: string | undefined) {
  useEffect(() => {
    if (title) setPageTitle(title);
  }, [title]);
}
