import { Toaster } from '@/shared/components/ui/sonner';
import { useColorMode } from '@/shared/hooks/useColorMode';
import './TheToaster.css';

export function TheToaster() {
  const { isDark } = useColorMode();

  return (
    <Toaster
      className="the-toaster"
      position="bottom-right"
      theme={isDark ? 'dark' : 'light'}
      expand
      duration={7000}
    />
  );
}
