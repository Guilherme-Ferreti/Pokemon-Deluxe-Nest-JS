import type { Icon } from '@tabler/icons-react';
import type { ComponentProps, ReactNode } from 'react';
import { Badge } from '@/shared/components/ui/badge';
import { Card } from '@/shared/components/ui/card';

type IncubatorCardProps = ComponentProps<typeof Card> & {
  index: number;
  badge: { icon: Icon; text: string };
  picture?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
};

export function IncubatorCard({
  index,
  badge,
  picture,
  children,
  footer,
  ...props
}: IncubatorCardProps) {
  return (
    <Card
      className="h-full min-h-68 justify-between gap-4 p-4 transition-shadow hover:shadow-md"
      {...props}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-muted-foreground">#{index}</p>
        <Badge variant="secondary">
          <badge.icon />
          <span>{badge.text}</span>
        </Badge>
      </div>
      {picture}
      <p className="text-center text-sm text-muted-foreground">{children}</p>
      {footer}
    </Card>
  );
}
