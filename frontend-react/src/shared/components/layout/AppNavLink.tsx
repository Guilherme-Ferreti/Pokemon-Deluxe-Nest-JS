import type { Icon } from '@tabler/icons-react';
import type { ComponentProps } from 'react';
import { Link, useLocation } from 'react-router';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { cn } from '@/shared/lib/utils';

type AppNavLinkProps = Omit<ComponentProps<'a'>, 'href' | 'children'> & {
  title: string;
  /** Leave out while the page doesn't exist, to show the link as disabled. */
  to?: string;
  icon?: Icon;
  /** Something waits in the page: shows a dot. */
  notice?: string;
};

export function AppNavLink({
  title,
  to,
  icon: Icon,
  notice,
  className,
  ...props
}: AppNavLinkProps) {
  const { pathname } = useLocation();

  const content = (
    <>
      {Icon && <Icon />}
      <span>{title}</span>
      {notice && (
        <>
          <span
            className="absolute top-1 right-1 hidden size-2 rounded-full bg-primary group-data-[collapsible=icon]:block"
            aria-hidden="true"
          />
          <Tooltip>
            <TooltipTrigger asChild>
              <span
                className="ml-auto size-2 shrink-0 rounded-full bg-primary group-data-[collapsible=icon]:hidden"
                data-test="app-nav-link__notice-indicator"
              />
            </TooltipTrigger>
            <TooltipContent side="right">{notice}</TooltipContent>
          </Tooltip>
          <span className="sr-only">({notice})</span>
        </>
      )}
    </>
  );

  if (!to) {
    return (
      <span
        className={className}
        aria-disabled="true"
        {...props}
      >
        {content}
      </span>
    );
  }

  return (
    <Link
      className={cn(notice && 'relative', className)}
      to={to}
      aria-current={to === pathname ? 'page' : undefined}
      {...props}
    >
      {content}
    </Link>
  );
}
