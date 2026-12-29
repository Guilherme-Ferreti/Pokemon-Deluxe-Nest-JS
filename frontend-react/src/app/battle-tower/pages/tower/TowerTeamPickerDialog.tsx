import { Dialog, DialogScrollContent } from '@/shared/components/ui/dialog';
import type { TowerPokemon } from '../../types/tower';
import { TowerTeamPicker } from './TowerTeamPicker';

type TowerTeamPickerDialogProps = {
  teamSize: number;
  boxPickerSize: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  team: TowerPokemon[];
  onTeamChange: (team: TowerPokemon[]) => void;
};

export function TowerTeamPickerDialog({
  open,
  onOpenChange,
  ...props
}: TowerTeamPickerDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogScrollContent
        className="sm:max-w-2xl"
        data-test="tower-team-picker-dialog"
      >
        <TowerTeamPicker
          onOpenChange={onOpenChange}
          {...props}
        />
      </DialogScrollContent>
    </Dialog>
  );
}
