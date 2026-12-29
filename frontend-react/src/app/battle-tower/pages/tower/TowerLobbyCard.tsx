import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { Button } from '@/shared/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import { useTeamOrder } from '../../hooks/useTeamOrder';
import { useTowerActions } from '../../hooks/useTowerActions';
import type { TowerPokemon } from '../../types/tower';
import { TowerTeamPickerDialog } from './TowerTeamPickerDialog';
import { TowerTeamSlot } from './TowerTeamSlot';

type TowerLobbyCardProps = {
  teamSize: number;
  boxPickerSize: number;
};

export function TowerLobbyCard({
  teamSize,
  boxPickerSize,
}: TowerLobbyCardProps) {
  const actions = useTowerActions();

  const [team, setTeam] = useState<TowerPokemon[]>([]);

  const [isPickerOpen, setIsPickerOpen] = useState(false);

  const order = useTeamOrder(team, (reordered) => setTeam(reordered));

  return (
    <Card data-test="tower-lobby-card">
      <CardHeader className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>Your team</CardTitle>
          <CardDescription>
            Pick {teamSize} Pokémon from your party or Box, in sending-out
            order. The run uses them as they are when it starts.
          </CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          data-test="tower-lobby-card__choose-team-button"
          disabled={!!actions.run.running}
          onClick={() => setIsPickerOpen(true)}
        >
          Choose your team
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ol
          className="grid grid-cols-1 gap-2 @2xl/main-content:grid-cols-2"
          aria-label="Your team in sending-out order"
        >
          {team.map((pokemon, index) => (
            <TowerTeamSlot
              key={pokemon.id}
              pokemon={pokemon}
              position={index + 1}
              isLast={index === team.length - 1}
              isLead={index === 0}
              canMove={!actions.run.running}
              onMoveEarlier={() => order.move(index, index - 1)}
              onMoveLater={() => order.move(index, index + 1)}
              onDragStart={() => order.setDraggedIndex(index)}
              onDragEnd={() => order.setDraggedIndex(undefined)}
              onDrop={() => order.dropOn(index)}
            />
          ))}
          {Array.from(
            { length: teamSize - team.length },
            (_, index) => index + 1,
          ).map((emptySlot) => (
            <li
              className="flex min-h-16 items-center justify-center rounded-lg border border-dashed bg-muted/30 p-2 text-sm text-muted-foreground"
              key={`empty-${emptySlot}`}
            >
              Empty slot
            </li>
          ))}
        </ol>
        <div className="flex flex-wrap items-center gap-3">
          <AppButton
            type="button"
            size="lg"
            data-test="tower-lobby-card__start-run-button"
            loading={actions.run.running === 'start'}
            disabled={team.length !== teamSize}
            onClick={() => actions.start(team.map(({ id }) => id))}
          >
            Start run
          </AppButton>
          <span className="text-sm text-muted-foreground">
            No healing between floors, except at checkpoints (floors 10, 25, 45,
            70, 100…).
          </span>
        </div>
      </CardContent>
      <TowerTeamPickerDialog
        open={isPickerOpen}
        onOpenChange={setIsPickerOpen}
        team={team}
        onTeamChange={setTeam}
        teamSize={teamSize}
        boxPickerSize={boxPickerSize}
      />
    </Card>
  );
}
