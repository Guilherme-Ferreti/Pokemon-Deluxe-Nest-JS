import { useState } from 'react';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import type { PartyMember } from '../types/party';
import { PartyMemberLevel } from './PartyMemberLevel';

type PartySwapPickerProps = {
  pokemonName: string;
  members: PartyMember[];
  loading: boolean;
  onSwap: (leavingPokemon: PartyMember) => void;
};

/** Mounted when the dialog opens, so it starts from scratch each time. */
export function PartySwapPicker({
  pokemonName,
  members,
  loading,
  onSwap,
}: PartySwapPickerProps) {
  const [leavingPokemonId, setLeavingPokemonId] = useState<string>();

  const leavingPokemon = members.find(({ id }) => id === leavingPokemonId);

  return (
    <>
      <DialogHeader>
        <DialogTitle>Your party is full</DialogTitle>
        <DialogDescription>
          Choose a Pokémon to send to the Box. {pokemonName} takes its place.
        </DialogDescription>
      </DialogHeader>
      <RadioGroup
        className="-mx-1 min-h-0 flex-1 scrollbar-thin gap-2 overflow-y-auto px-1 py-1"
        value={leavingPokemonId}
        onValueChange={setLeavingPokemonId}
        aria-label="Party Pokémon"
        data-test="party-swap-dialog__party-list"
        disabled={loading}
      >
        {members.map((member) => (
          <AppChoiceCard
            key={member.id}
            data-test={`party-swap-dialog__pokemon-${member.id}-radio`}
            value={member.id}
          >
            <SpeciesPortrait
              className="size-10"
              url={member.portrait}
              name={member.name}
            />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-sm font-medium">{member.name}</span>
              <PartyMemberLevel member={member} />
            </span>
          </AppChoiceCard>
        ))}
      </RadioGroup>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        </DialogClose>
        <AppButton
          type="button"
          data-test="party-swap-dialog__swap-button"
          disabled={!leavingPokemon}
          loading={loading}
          onClick={() => leavingPokemon && onSwap(leavingPokemon)}
        >
          {leavingPokemon ? `Swap with ${leavingPokemon.name}` : 'Swap'}
        </AppButton>
      </DialogFooter>
    </>
  );
}
