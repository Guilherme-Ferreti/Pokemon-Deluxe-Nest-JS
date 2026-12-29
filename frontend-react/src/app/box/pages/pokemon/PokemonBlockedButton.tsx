import type { ComponentProps, ReactNode } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

type PokemonBlockedButtonProps = Omit<
  ComponentProps<typeof Button>,
  'disabled'
> & {
  reason: string;
  className?: string;
  children?: ReactNode;
};

export function PokemonBlockedButton({
  reason,
  className,
  children,
  ...props
}: PokemonBlockedButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className={className}
          tabIndex={-1}
        >
          <Button
            {...props}
            type="button"
            variant="outline"
            disabled
          >
            {children}
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{reason}</TooltipContent>
    </Tooltip>
  );
}
