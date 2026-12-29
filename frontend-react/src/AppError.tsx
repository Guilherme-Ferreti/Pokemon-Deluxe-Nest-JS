import { IconCloudOff } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';

/** Shown when a page can't be loaded or breaks, instead of a blank screen. */
export function AppError() {
  return (
    <main className="flex min-h-screen">
      <AppErrorState
        title="Something went wrong"
        data-test="app__error-state"
        icon={IconCloudOff}
        onRetry={() => window.location.reload()}
      />
    </main>
  );
}
