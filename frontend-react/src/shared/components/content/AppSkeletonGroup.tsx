import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

type AppSkeletonGroupProps = {
  label: string;
  className?: string;
  children?: ReactNode;
};

export function AppSkeletonGroup({
  label,
  className,
  children,
}: AppSkeletonGroupProps) {
  return (
    <div
      className={cn(
        'animate-in delay-300 fill-mode-backwards fade-in',
        className,
      )}
      role="status"
      aria-label={label}
    >
      {children}
    </div>
  );
}
