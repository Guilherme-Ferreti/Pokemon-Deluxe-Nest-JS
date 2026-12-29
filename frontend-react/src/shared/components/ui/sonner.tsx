import {
  IconAlertCircle,
  IconAlertTriangle,
  IconCircleCheck,
  IconInfoCircle,
  IconLoader2,
  IconX,
} from '@tabler/icons-react';
import type { CSSProperties } from 'react';
import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { cn } from '@/shared/lib/utils';

const icons = {
  success: <IconCircleCheck className="size-4" />,
  info: <IconInfoCircle className="size-4" />,
  warning: <IconAlertTriangle className="size-4" />,
  error: <IconAlertCircle className="size-4" />,
  loading: <IconLoader2 className="size-4 animate-spin" />,
  close: <IconX className="size-4" />,
};

const colors = {
  '--normal-bg': 'var(--popover)',
  '--normal-text': 'var(--popover-foreground)',
  '--normal-border': 'var(--border)',
  '--border-radius': 'var(--radius)',
} as CSSProperties;

export function Toaster({ className, ...props }: ToasterProps) {
  return (
    <Sonner
      className={cn('toaster group', className)}
      style={colors}
      icons={icons}
      {...props}
    />
  );
}
