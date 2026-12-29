import { cn } from '@/shared/lib/utils';

type ItemSpriteProps = {
  name: string;
  url?: string | null;
  className?: string;
};

export function ItemSprite({ name, url, className }: ItemSpriteProps) {
  return url ? (
    <img
      className={cn('inline-block size-8', className)}
      alt={`${name} sprite`}
      src={url}
    />
  ) : (
    <span
      className={cn('inline-block size-8', className)}
      aria-hidden="true"
    />
  );
}
