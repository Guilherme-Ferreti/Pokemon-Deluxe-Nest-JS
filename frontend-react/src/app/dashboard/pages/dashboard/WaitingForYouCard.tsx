import { IconCheck } from '@tabler/icons-react';
import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/button';
import { useApiData } from '@/shared/hooks/useApiData';
import { describeWaitingItems } from '../../lib/waiting-items';
import type { Waiting } from '../../types/dashboard';
import { DashboardCard } from './DashboardCard';

export function WaitingForYouCard() {
  const waiting = useApiData<Waiting>('/dashboard/waiting');

  const items = waiting.data ? describeWaitingItems(waiting.data) : [];

  return (
    <DashboardCard
      title="Waiting for you"
      data-test="waiting-for-you-card"
      source={waiting}
      skeletonRows={3}
    >
      {items.length > 0 ? (
        <ul className="flex flex-col divide-y">
          {items.map((item) => (
            <li
              className="flex items-center gap-3 px-4 py-2"
              key={item.id}
              data-test={`waiting-for-you-card__${item.id}-item`}
            >
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground"
                aria-hidden="true"
              >
                <item.icon className="size-4" />
              </span>
              <span className="flex-1 text-sm">{item.text}</span>
              <Button
                variant="outline"
                size="sm"
                asChild
              >
                <Link
                  to={item.to}
                  aria-label={`Go: ${item.text}`}
                >
                  Go
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p
          className="flex items-center gap-3 px-4 text-sm text-muted-foreground"
          data-test="waiting-for-you-card__empty-state"
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
            aria-hidden="true"
          >
            <IconCheck className="size-4" />
          </span>{' '}
          All caught up. Nothing needs you right now.
        </p>
      )}
    </DashboardCard>
  );
}
