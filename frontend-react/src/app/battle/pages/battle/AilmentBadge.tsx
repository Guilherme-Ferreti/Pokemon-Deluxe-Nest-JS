import { Badge } from '@/shared/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { ailmentLabels } from '@/shared/lib/labels';
import { cn } from '@/shared/lib/utils';
import type { BattleAilment } from '../../types/battle';

type AilmentBadgeProps = {
  ailment: BattleAilment;
};

const ailmentCodes: Record<BattleAilment, string> = {
  burn: 'BRN',
  freeze: 'FRZ',
  paralysis: 'PAR',
  poison: 'PSN',
  sleep: 'SLP',
};

const ailmentColors: Record<BattleAilment, string> = {
  burn: 'border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-700 dark:bg-orange-950 dark:text-orange-300',
  freeze:
    'border-cyan-300 bg-cyan-100 text-cyan-800 dark:border-cyan-700 dark:bg-cyan-950 dark:text-cyan-300',
  paralysis:
    'border-yellow-300 bg-yellow-100 text-yellow-800 dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-300',
  poison:
    'border-purple-300 bg-purple-100 text-purple-800 dark:border-purple-700 dark:bg-purple-950 dark:text-purple-300',
  sleep:
    'border-slate-300 bg-slate-100 text-slate-800 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300',
};

export function AilmentBadge({ ailment }: AilmentBadgeProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge
          className={cn('px-1 py-px text-xxs', ailmentColors[ailment])}
          aria-label={ailmentLabels[ailment]}
        >
          {ailmentCodes[ailment]}
        </Badge>
      </TooltipTrigger>
      <TooltipContent>{ailmentLabels[ailment]}</TooltipContent>
    </Tooltip>
  );
}
