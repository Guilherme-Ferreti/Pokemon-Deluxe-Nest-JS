import { IconSwords } from '@tabler/icons-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useBattle } from '../../hooks/useBattle';
import { BattleBoard } from './BattleBoard';
import { BattleActionsContext } from '../../hooks/useBattleActions';

const breadcrumbs = [{ name: 'Battle', to: routes.battle() }];

export function BattlePage() {
  const navigate = useNavigate();

  const battle = useBattle();

  const { isNotFound } = battle;

  useEffect(() => {
    if (isNotFound) void navigate(routes.dashboard(), { replace: true });
  }, [isNotFound, navigate]);

  return (
    <BattleActionsContext value={battle.actions}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        {battle.hasFailed && !battle.isNotFound ? (
          <AppErrorState
            title="We couldn't load your battle"
            data-test="battle__error-state"
            icon={IconSwords}
            onRetry={battle.reload}
          />
        ) : battle.data ? (
          <BattleBoard
            key={battle.data.id}
            battle={battle.data}
          />
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-4"
            label="Loading your battle"
          >
            <Skeleton className="h-14 w-72 rounded-xl" />
            <Skeleton className="h-80 rounded-xl" />
            <Skeleton className="h-56 rounded-xl" />
          </AppSkeletonGroup>
        )}
      </AuthenticatedLayout>
    </BattleActionsContext>
  );
}
