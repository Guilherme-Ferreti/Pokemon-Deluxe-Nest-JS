import { create } from 'zustand';
import { useMediaQuery } from './useMediaQuery';

export type ColorMode = 'auto' | 'light' | 'dark';

/** The script in `index.html` reads it too, before the first paint. */
const STORAGE_KEY = 'vueuse-color-scheme';

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');

const parseMode = (value: string | null): ColorMode =>
  value === 'light' || value === 'dark' ? value : 'auto';

const useStore = create<{ mode: ColorMode }>(() => ({
  mode: parseMode(localStorage.getItem(STORAGE_KEY)),
}));

function applyMode() {
  const { mode } = useStore.getState();
  const isDark = mode === 'auto' ? systemDark.matches : mode === 'dark';

  document.documentElement.classList.toggle('dark', isDark);
}

applyMode();
useStore.subscribe(applyMode);
systemDark.addEventListener('change', applyMode);

window.addEventListener('storage', ({ key, newValue }) => {
  if (key === STORAGE_KEY) useStore.setState({ mode: parseMode(newValue) });
});

function setMode(mode: ColorMode) {
  localStorage.setItem(STORAGE_KEY, mode);
  useStore.setState({ mode });
}

export function useColorMode() {
  const { mode } = useStore();
  const isSystemDark = useMediaQuery('(prefers-color-scheme: dark)');

  return {
    mode,
    isDark: mode === 'auto' ? isSystemDark : mode === 'dark',
    setMode,
  };
}
