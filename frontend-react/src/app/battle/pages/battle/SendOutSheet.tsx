import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import { useBattleActions } from '../../hooks/useBattleActions';
import type { BattleTeamMember } from '../../types/battle';
import { BattleTeamRadioGroup } from './BattleTeamRadioGroup';

type SendOutSheetProps = {
  open: boolean;
  team: BattleTeamMember[];
  faintedName: string;
};

export function SendOutSheet({ open, team, faintedName }: SendOutSheetProps) {
  const actions = useBattleActions();

  const [combatantIndex, setCombatantIndex] = useState<string | null>(null);

  async function sendOut() {
    await actions.sendOutPokemon(Number(combatantIndex));

    setCombatantIndex(null);
  }

  return (
    <Sheet open={open}>
      <SheetContent
        className="@container max-h-[85vh] gap-2.5 overflow-y-auto rounded-t-2xl px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        side="bottom"
        data-test="send-out-sheet"
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <span
          className="h-1 w-10 shrink-0 self-center rounded-full bg-muted-foreground/40"
          aria-hidden="true"
        />
        <SheetHeader className="p-0">
          <SheetTitle>{faintedName} fainted!</SheetTitle>
          <SheetDescription>
            Pick who to send out, then press Send out. This doesn't use a turn.
          </SheetDescription>
        </SheetHeader>
        <BattleTeamRadioGroup
          value={combatantIndex}
          onValueChange={setCombatantIndex}
          team={team}
          disabled={!!actions.running}
        />
        <AppButton
          className="self-end"
          type="button"
          size="lg"
          data-test="send-out-sheet__send-out-button"
          loading={!!actions.running}
          disabled={combatantIndex === null}
          onClick={sendOut}
        >
          Send out
        </AppButton>
      </SheetContent>
    </Sheet>
  );
}
