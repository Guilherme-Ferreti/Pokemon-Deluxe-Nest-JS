import type { ComponentProps, ReactNode } from 'react';
import { Button, type ButtonVariants } from '@/shared/components/ui/button';
import { Spinner } from '@/shared/components/ui/spinner';
import { cn } from '@/shared/lib/utils';

type AppButtonProps = ComponentProps<typeof Button> & {
  variant?: ButtonVariants['variant'];
  size?: ButtonVariants['size'];
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  children?: ReactNode;
};

export function AppButton({
  variant,
  size,
  loading,
  disabled,
  className,
  children,
  ...props
}: AppButtonProps) {
  return (
    <Button
      className={cn(
        'relative disabled:delay-200',
        loading && 'disabled:opacity-100',
        className,
      )}
      variant={variant}
      size={size}
      disabled={disabled || loading}
      aria-busy={loading}
      {...props}
    >
      <span
        className={cn(
          'inline-flex items-center justify-center gap-[inherit] has-[>svg]:-mx-1',
          loading && 'opacity-0 transition-opacity delay-200',
        )}
      >
        {children}
      </span>
      {loading && (
        <span className="absolute inset-0 flex animate-in items-center justify-center delay-200 fill-mode-backwards fade-in">
          <Spinner />
        </span>
      )}
    </Button>
  );
}
