import type { Icon } from '@tabler/icons-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

type AppInfoCardSectionTitleProps = {
  title: string;
  icon?: Icon;
  iconTooltipText?: string;
};

export function AppInfoCardSectionTitle({
  title,
  icon: Icon,
  iconTooltipText,
}: AppInfoCardSectionTitleProps) {
  return !Icon ? (
    <span className="text-sm font-bold">{title}</span>
  ) : (
    <span className="flex items-center gap-2 text-sm font-bold">
      <span>{title}</span>
      {iconTooltipText ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Icon size="14" />
          </TooltipTrigger>
          <TooltipContent>{iconTooltipText}</TooltipContent>
        </Tooltip>
      ) : (
        <Icon size="14" />
      )}
    </span>
  );
}
