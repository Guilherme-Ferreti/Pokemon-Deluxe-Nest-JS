import { IconCloudOff } from '@tabler/icons-react';
import type { ComponentProps, ReactNode } from 'react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { Skeleton } from '@/shared/components/ui/skeleton';

type DashboardCardProps = ComponentProps<typeof Card> & {
  title: string;
  /** What `useApiData` returned for the card. */
  source: { data?: unknown; hasFailed: boolean; reload: () => unknown };
  skeletonRows: number;
  action?: ReactNode;
  children?: ReactNode;
};

export function DashboardCard({
  title,
  source,
  skeletonRows,
  action,
  children,
  ...props
}: DashboardCardProps) {
  return (
    <Card
      className="gap-4"
      {...props}
    >
      <CardHeader className="flex items-center justify-between gap-4">
        <CardTitle asChild>
          <h2>{title}</h2>
        </CardTitle>
        {action}
      </CardHeader>
      <CardContent className="px-2">
        {source.data ? (
          children
        ) : source.hasFailed ? (
          <AppErrorState
            title="We couldn't load this"
            icon={IconCloudOff}
            onRetry={source.reload}
          />
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-2.5 px-4"
            label={`Loading ${title}`}
          >
            {Array.from({ length: skeletonRows }, (_, index) => (
              <Skeleton
                className="h-8"
                key={index}
              />
            ))}
          </AppSkeletonGroup>
        )}
      </CardContent>
    </Card>
  );
}
