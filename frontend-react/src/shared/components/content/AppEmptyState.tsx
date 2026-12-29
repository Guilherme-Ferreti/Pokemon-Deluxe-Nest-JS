import type { Icon } from '@tabler/icons-react';
import type { ComponentProps, ReactNode } from 'react';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/shared/components/ui/empty';

type AppEmptyStateProps = ComponentProps<typeof Empty> & {
  title: string;
  description: string;
  icon?: Icon;
  children?: ReactNode;
};

export function AppEmptyState({
  title,
  description,
  icon: Icon,
  children,
  ...props
}: AppEmptyStateProps) {
  return (
    <Empty {...props}>
      <EmptyHeader>
        {Icon ? (
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
        ) : null}
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {children ? <EmptyContent>{children}</EmptyContent> : null}
    </Empty>
  );
}
