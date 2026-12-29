import type { ReactNode } from 'react';

type AppCheckboxGroupProps = {
  title: string;
  children?: ReactNode;
};

export function AppCheckboxGroup({ title, children }: AppCheckboxGroupProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_3fr] sm:gap-4">
      <p className="text-sm font-semibold">{title}</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">{children}</div>
    </div>
  );
}
