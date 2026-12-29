import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/utils';

type AppSectionProps = {
  className?: string;
  children?: ReactNode;
};

export function AppSection({ className, children }: AppSectionProps) {
  return (
    <section
      className={cn('@container/section flex flex-col gap-4', className)}
    >
      {children}
    </section>
  );
}
