import type { ComponentProps, ReactNode } from 'react';
import { Badge } from '@/shared/components/ui/badge';

type AppIndicatorProps = ComponentProps<'div'> & {
  show: boolean;
  text?: string;
  children?: ReactNode;
};

export function AppIndicator({
  show,
  text,
  children,
  ...props
}: AppIndicatorProps) {
  return (
    <div
      className="relative"
      {...props}
    >
      {children}
      {show && text ? (
        <Badge
          className="absolute top-0 right-0 size-4 translate-x-1/2 -translate-y-1/2 rounded-full px-1 font-mono font-semibold tabular-nums"
          variant="destructive"
        >
          {text}
        </Badge>
      ) : null}
      {show && !text && (
        <div className="absolute top-0 right-0 size-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-destructive" />
      )}
    </div>
  );
}
