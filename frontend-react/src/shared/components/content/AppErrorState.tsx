import type { Icon } from '@tabler/icons-react';
import type { ComponentProps } from 'react';
import { Button } from '@/shared/components/ui/button';
import { AppEmptyState } from './AppEmptyState';

type AppErrorStateProps = Omit<
  ComponentProps<typeof AppEmptyState>,
  'description' | 'children'
> & {
  title: string;
  icon: Icon;
  onRetry: () => unknown;
};

export function AppErrorState({
  title,
  icon,
  onRetry,
  ...props
}: AppErrorStateProps) {
  return (
    <AppEmptyState
      description="Please try again in a moment."
      title={title}
      icon={icon}
      {...props}
    >
      <Button
        type="button"
        variant="outline"
        onClick={() => onRetry()}
      >
        Try again
      </Button>
    </AppEmptyState>
  );
}
