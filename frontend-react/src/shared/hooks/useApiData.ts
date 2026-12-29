import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { ApiError, apiGet } from '@/shared/lib/api';
import { useLiveState } from './useLiveState';

type RequestStatus = 'loading' | 'loaded' | 'failed' | 'not-found';

/** The data stays while it's loaded again, also from another path. */
export function useApiData<T>(path: string) {
  const [data, setData, getData] = useLiveState<T | undefined>(undefined);
  const [status, setStatus] = useState<RequestStatus>('loading');
  const latestRequest = useRef<symbol>(undefined);
  const latestPath = useRef(path);

  useLayoutEffect(() => {
    latestPath.current = path;
  }, [path]);

  const reload = useCallback(async () => {
    const request = Symbol();

    latestRequest.current = request;
    setStatus('loading');

    try {
      const result = await apiGet<T>(latestPath.current);

      if (request !== latestRequest.current) return;

      setData(result);
      setStatus('loaded');
    } catch (error) {
      if (request !== latestRequest.current) return;

      const isNotFound = error instanceof ApiError && error.status === 404;

      setStatus(isNotFound ? 'not-found' : 'failed');
    }
  }, [setData]);

  useEffect(() => {
    // Loading shows at once for a new path too.
    // oxlint-disable-next-line react/set-state-in-effect
    void reload();
  }, [path, reload]);

  return {
    data,
    isLoading: status === 'loading',
    hasFailed: status === 'failed' || status === 'not-found',
    isNotFound: status === 'not-found',
    reload,
    setData,
    getData,
  };
}
