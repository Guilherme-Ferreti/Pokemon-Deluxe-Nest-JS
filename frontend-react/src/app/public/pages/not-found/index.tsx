import { IconMapOff } from '@tabler/icons-react';
import { Link } from 'react-router';
import { useSession } from '@/app/auth/hooks/useSession';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { Button } from '@/shared/components/ui/button';
import { routes } from '@/shared/lib/routes';
import { cn } from '@/shared/lib/utils';

export function NotFoundPage() {
  const session = useSession();

  return (
    <main className="flex min-h-screen">
      <AppEmptyState
        title="Page not found"
        description="This page doesn't exist or has moved."
        data-test="not-found"
        icon={IconMapOff}
      >
        <Button
          className={cn(session.isLoading && 'invisible')}
          asChild
        >
          {session.user ? (
            <Link
              data-test="not-found__dashboard-link"
              to={routes.dashboard()}
            >
              Go to dashboard
            </Link>
          ) : (
            <Link
              data-test="not-found__home-link"
              to={routes.home()}
            >
              Go to home page
            </Link>
          )}
        </Button>
      </AppEmptyState>
    </main>
  );
}
