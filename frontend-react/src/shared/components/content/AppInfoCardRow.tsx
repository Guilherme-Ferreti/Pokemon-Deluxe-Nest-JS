import type { ComponentProps, ReactNode } from 'react';

type AppInfoCardRowProps = ComponentProps<'div'> & {
  title: string;
  text?: string;
  children?: ReactNode;
};

export function AppInfoCardRow({
  title,
  text,
  children,
  ...props
}: AppInfoCardRowProps) {
  return (
    <div
      className="flex flex-wrap items-center justify-between gap-3"
      {...props}
    >
      <span className="text-sm font-medium text-muted-foreground">{title}</span>
      {text ? (
        <span className="text-sm text-foreground">{text}</span>
      ) : (
        children
      )}
    </div>
  );
}
