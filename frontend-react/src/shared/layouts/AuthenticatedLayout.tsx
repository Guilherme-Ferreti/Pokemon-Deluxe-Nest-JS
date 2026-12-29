import type { ReactNode } from 'react';
import { NotificationBell } from '@/app/notifications/components/NotificationBell';
import { AppBreadcrumbs } from '@/shared/components/layout/AppBreadcrumbs';
import { AppSidebar } from '@/shared/components/layout/AppSidebar';
import { SidebarInset, SidebarProvider } from '@/shared/components/ui/sidebar';
import { cn } from '@/shared/lib/utils';

type AuthenticatedLayoutProps = {
  pageSize?: 'small' | 'default';
  breadcrumbs?: { name: string; to?: string }[];
  children?: ReactNode;
};

export function AuthenticatedLayout({
  pageSize = 'default',
  breadcrumbs,
  children,
}: AuthenticatedLayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div
          className={cn(
            'mx-auto w-full pt-4 pr-4 pb-6',
            pageSize === 'small' && '4xl:pr-0 max-w-4xl',
            pageSize === 'default' && '6xl:pr-0 max-w-6xl',
          )}
        >
          <div className="mb-4 flex min-h-9 items-start justify-between gap-2">
            {breadcrumbs ? <AppBreadcrumbs breadcrumbs={breadcrumbs} /> : null}
            <div className="ml-auto shrink-0">
              <NotificationBell />
            </div>
          </div>
          <div className="@container/main-content space-y-8">{children}</div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
