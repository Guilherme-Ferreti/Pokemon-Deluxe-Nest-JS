import type { ReactNode } from 'react';

type AppPageHeaderProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

export function AppPageHeader({
  title,
  description,
  children,
}: AppPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <h1
          className="text-2xl font-bold text-foreground"
          data-test="page-header__title"
        >
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </div>
  );
}
