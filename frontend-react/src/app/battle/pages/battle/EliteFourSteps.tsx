import { IconCheck, IconChevronRight } from '@tabler/icons-react';
import { Badge } from '@/shared/components/ui/badge';
import { cn } from '@/shared/lib/utils';
import type { BattleEliteFourRun } from '../../types/battle';

type EliteFourStepsProps = {
  steps: BattleEliteFourRun['steps'];
};

export function EliteFourSteps({ steps }: EliteFourStepsProps) {
  return (
    <ol
      className="flex flex-wrap items-center gap-1"
      aria-label="Elite Four progress"
      data-test="elite-four-steps"
    >
      {steps.map((step, index) => (
        <li
          className="flex items-center gap-1"
          key={index}
        >
          {index > 0 && (
            <IconChevronRight
              className="size-4 text-muted-foreground"
              aria-hidden="true"
            />
          )}
          <Badge
            className={cn(
              'rounded-full',
              step.isBeaten && 'text-muted-foreground',
              step.isCurrent && 'border-foreground font-semibold',
            )}
            variant={step.isCurrent ? 'outline' : 'secondary'}
            aria-current={step.isCurrent ? 'step' : undefined}
          >
            {step.name} {step.isBeaten && <IconCheck aria-label="beaten" />}
          </Badge>
        </li>
      ))}
    </ol>
  );
}
