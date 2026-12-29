import { useSession } from '@/app/auth/hooks/useSession';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { DailyMissionsCard } from './DailyMissionsCard';
import { LatestCapturesCard } from './LatestCapturesCard';
import { RecentTradesCard } from './RecentTradesCard';
import { ShortcutList } from './ShortcutList';
import { WaitingForYouCard } from './WaitingForYouCard';

const breadcrumbs = [
  { name: 'Dashboard', to: routes.dashboard() },
  { name: 'Overview' },
];

export function DashboardPage() {
  const session = useSession();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        description="Here's what's happening."
        title={`Welcome back, ${session.user?.name}!`}
      />
      <div className="grid items-start gap-4 lg:grid-cols-2">
        <WaitingForYouCard />
        <DailyMissionsCard />
        <LatestCapturesCard />
        <RecentTradesCard />
      </div>
      <ShortcutList />
    </AuthenticatedLayout>
  );
}
