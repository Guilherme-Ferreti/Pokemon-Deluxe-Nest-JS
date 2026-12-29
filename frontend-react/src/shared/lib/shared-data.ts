import { useEffect } from 'react';
import { create } from 'zustand';
import { apiGet } from './api';

type SharedData<T> = {
  data: T | undefined;
  status: 'idle' | 'loading' | 'loaded' | 'failed';
};

/**
 * A hook for data that never changes while the player is here: every component
 * shares one request, which is made again only if it failed.
 */
export function createSharedDataHook<T>(path: string) {
  const useStore = create<SharedData<T>>(() => ({
    data: undefined,
    status: 'idle',
  }));

  async function load() {
    const { status } = useStore.getState();

    if (status === 'loading' || status === 'loaded') return;

    useStore.setState({ status: 'loading' });

    try {
      useStore.setState({ data: await apiGet<T>(path), status: 'loaded' });
    } catch {
      useStore.setState({ status: 'failed' });
    }
  }

  return function useSharedData() {
    const { data, status } = useStore();

    useEffect(() => {
      void load();
    }, []);

    return {
      data,
      isLoading: status === 'idle' || status === 'loading',
      hasFailed: status === 'failed',
      retry: load,
    };
  };
}
