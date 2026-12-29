import { cn } from '@/shared/lib/utils';

type SpeciesSpriteProps = {
  url: string | null;
  name: string;
  className?: string;
};

export function SpeciesSprite({ url, name, className }: SpeciesSpriteProps) {
  return (
    <img
      className={cn('size-24 shrink-0', className)}
      loading="lazy"
      src={url ?? undefined}
      alt={name}
    />
  );
}
