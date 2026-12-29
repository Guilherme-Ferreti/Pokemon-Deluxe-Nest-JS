import { IconRefresh } from '@tabler/icons-react';
import type { ComponentProps } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { Button } from '@/shared/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { useMissionActions } from '../../hooks/useMissionActions';
import type { Mission } from '../../types/missions';

type MissionRerollButtonProps = ComponentProps<typeof Tooltip> & {
  mission: Mission;
  isUsed: boolean;
};

export function MissionRerollButton({
  mission,
  isUsed,
  ...props
}: MissionRerollButtonProps) {
  const actions = useMissionActions();

  return isUsed ? (
    <Tooltip {...props}>
      <TooltipTrigger asChild>
        <span tabIndex={0}>
          <Button
            {...props}
            type="button"
            variant="ghost"
            disabled
          >
            <IconRefresh /> Reroll
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>One reroll per day</TooltipContent>
    </Tooltip>
  ) : (
    <AppButton
      {...props}
      type="button"
      variant="ghost"
      loading={actions.busyId === mission.id}
      disabled={!!actions.busyId}
      onClick={() => actions.reroll(mission)}
    >
      <IconRefresh /> Reroll
    </AppButton>
  );
}
