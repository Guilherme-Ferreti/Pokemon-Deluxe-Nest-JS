import { IconBell } from '@tabler/icons-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppButton } from '@/shared/components/form/AppButton';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { useApiData } from '@/shared/hooks/useApiData';
import { apiPost } from '@/shared/lib/api';
import { formatTimeAgo } from '@/shared/lib/time';
import { cn } from '@/shared/lib/utils';
import {
  setUnreadCount,
  useUnreadNotifications,
} from '../hooks/useUnreadNotifications';
import { describeNotification, notificationLink } from '../lib/notifications';
import type { LatestNotifications } from '../types/notification';

type NotificationListProps = {
  onNavigate: () => void;
};

export function NotificationList({ onNavigate }: NotificationListProps) {
  const unread = useUnreadNotifications();

  const latest = useApiData<LatestNotifications>('/notifications');

  const [isMarkingRead, setIsMarkingRead] = useState(false);

  const { data } = latest;

  useEffect(() => {
    if (data) setUnreadCount(data.unreadCount);
  }, [data]);

  async function markAllAsRead() {
    setIsMarkingRead(true);

    try {
      await apiPost('/notifications/read', {});
      await latest.reload();
    } catch {
      // The API client already told the player what went wrong.
    } finally {
      setIsMarkingRead(false);
    }
  }

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-2 py-1">
        <h2 className="text-sm font-semibold">Notifications</h2>
        {unread.count > 0 && (
          <AppButton
            type="button"
            variant="ghost"
            size="sm"
            data-test="notification-bell__mark-all-read-button"
            loading={isMarkingRead}
            onClick={markAllAsRead}
          >
            Mark all as read
          </AppButton>
        )}
      </div>
      {latest.hasFailed && !latest.data ? (
        <AppErrorState
          title="We couldn't load your notifications"
          data-test="notification-bell__error-state"
          icon={IconBell}
          onRetry={latest.reload}
        />
      ) : !latest.data ? (
        <AppSkeletonGroup
          className="flex flex-col gap-2 p-2"
          label="Loading your notifications"
        >
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton
              className="h-9"
              key={index}
            />
          ))}
        </AppSkeletonGroup>
      ) : latest.data.notifications.length === 0 ? (
        <p
          className="px-2 py-6 text-center text-sm text-muted-foreground"
          data-test="notification-bell__empty-state"
        >
          No notifications yet
        </p>
      ) : (
        <ul
          className="flex max-h-96 flex-col overflow-y-auto"
          data-test="notification-bell__list"
        >
          {latest.data.notifications.map((notification) => (
            <li key={notification.id}>
              <Link
                className="flex items-start gap-2.5 rounded-md p-2 hover:bg-muted"
                to={notificationLink(notification)}
                data-test={`notification-bell__${notification.kind}-item`}
                onClick={() => onNavigate()}
              >
                <span
                  className={cn(
                    'mt-1.5 size-2 shrink-0 rounded-full',
                    !notification.isRead && 'bg-primary',
                  )}
                  aria-hidden="true"
                />
                <span className="flex flex-col gap-0.5">
                  <span className="text-sm">
                    {describeNotification(notification)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatTimeAgo(notification.createdAt)}
                  </span>
                  {!notification.isRead && (
                    <span className="sr-only">Unread</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
