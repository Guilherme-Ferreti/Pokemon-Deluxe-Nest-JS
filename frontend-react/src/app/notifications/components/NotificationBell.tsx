import { IconBell } from '@tabler/icons-react';
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover';
import { useUnreadNotifications } from '../hooks/useUnreadNotifications';
import { NotificationList } from './NotificationList';

export function NotificationBell() {
  const unread = useUnreadNotifications();

  const [isOpen, setIsOpen] = useState(false);

  return (
    <Popover
      open={isOpen}
      onOpenChange={setIsOpen}
    >
      <PopoverTrigger asChild>
        <Button
          className="relative"
          type="button"
          variant="ghost"
          size="icon"
          data-test="notification-bell__open-button"
          aria-label={
            unread.count > 0
              ? `Notifications, ${unread.count} unread`
              : 'Notifications'
          }
        >
          <IconBell />
          {unread.count > 0 && (
            <span
              className="absolute top-0.5 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-white tabular-nums"
              aria-hidden="true"
              data-test="notification-bell__unread-indicator"
            >
              {unread.count > 99 ? '99+' : unread.count}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-1 p-2"
        align="end"
        aria-label="Notifications"
        data-test="notification-bell__popover"
      >
        <NotificationList onNavigate={() => setIsOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
