import type { ComponentProps } from 'react';
import { Link } from 'react-router';
import { routes } from '@/shared/lib/routes';

type PlayerNameLinkProps = Omit<ComponentProps<typeof Link>, 'to'> & {
  id: string;
  name: string;
};

export function PlayerNameLink({ id, name, ...props }: PlayerNameLinkProps) {
  return (
    <Link
      className="font-semibold text-foreground hover:underline"
      to={routes.player(id)}
      {...props}
    >
      {name}
    </Link>
  );
}
