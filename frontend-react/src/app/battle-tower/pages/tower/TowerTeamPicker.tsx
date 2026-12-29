import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import type { TowerPokemon } from '../../types/tower';
import { TowerPokemonPicker } from './TowerPokemonPicker';

type TowerTeamPickerProps = {
  teamSize: number;
  boxPickerSize: number;
  onOpenChange: (open: boolean) => void;
  team: TowerPokemon[];
  onTeamChange: (team: TowerPokemon[]) => void;
};

/** Mounted when the dialog opens, so it starts from scratch each time. */
export function TowerTeamPicker({
  teamSize,
  boxPickerSize,
  onOpenChange,
  team,
  onTeamChange,
}: TowerTeamPickerProps) {
  const [picked, setPicked] = useState(team);

  function confirmTeam() {
    onTeamChange(picked);
    onOpenChange(false);
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Choose {teamSize} Pokémon</DialogTitle>
        <DialogDescription
          className="tabular-nums"
          data-test="tower-team-picker-dialog__count-indicator"
        >
          {picked.length} / {teamSize} chosen, in sending-out order
        </DialogDescription>
      </DialogHeader>
      <Tabs
        className="gap-3"
        defaultValue="party"
      >
        <TabsList>
          <TabsTrigger
            value="party"
            data-test="tower-team-picker-dialog__party-button"
          >
            Party
          </TabsTrigger>
          <TabsTrigger
            value="box"
            data-test="tower-team-picker-dialog__box-button"
          >
            Box
          </TabsTrigger>
        </TabsList>
        <TabsContent value="party">
          <TowerPokemonPicker
            value={picked}
            onValueChange={setPicked}
            from="party"
            teamSize={teamSize}
          />
        </TabsContent>
        <TabsContent value="box">
          <TowerPokemonPicker
            value={picked}
            onValueChange={setPicked}
            from="box"
            teamSize={teamSize}
            maxShown={boxPickerSize}
          />
        </TabsContent>
      </Tabs>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="button"
          data-test="tower-team-picker-dialog__use-team-button"
          disabled={picked.length !== teamSize}
          onClick={confirmTeam}
        >
          Use this team
        </Button>
      </DialogFooter>
    </>
  );
}
