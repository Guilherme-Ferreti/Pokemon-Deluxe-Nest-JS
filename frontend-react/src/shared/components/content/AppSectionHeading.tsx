import type { Icon } from '@tabler/icons-react';
import { cn } from '@/shared/lib/utils';

type AppSectionHeadingProps = {
  title: string;
  description?: string;
  id?: string;
  icon?: Icon;
};

export function AppSectionHeading({
  title,
  description,
  id,
  icon: Icon,
}: AppSectionHeadingProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <h2
        className="flex items-center gap-1 text-xl font-bold text-foreground"
        id={id}
      >
        {Icon ? <Icon /> : null}
        <span>{title}</span>
      </h2>
      <p className={cn('text-sm text-muted-foreground', Icon && 'ml-7')}>
        {description}
      </p>
    </div>
  );
}
