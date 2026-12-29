import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/utils';

type SpeciesPortraitProps = ComponentProps<'img'> & {
  url: string | null;
  name: string;
  className?: string;
};

export function SpeciesPortrait({
  url,
  name,
  className,
  ...props
}: SpeciesPortraitProps) {
  return (
    <img
      className={cn('size-8 rounded-sm', className)}
      loading="lazy"
      src={url ?? undefined}
      alt={`${name}'s portrait`}
      {...props}
    />
  );
}
