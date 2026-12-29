import { PartyRemoveDialog } from '@/app/party/components/PartyRemoveDialog';
import { PartySwapDialog } from '@/app/party/components/PartySwapDialog';
import { usePartyMembership } from '@/app/party/hooks/usePartyMembership';
import { AppButton } from '@/shared/components/form/AppButton';
import { useReloadPokemon } from '../../hooks/useReloadPokemon';
import { TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import { PokemonBlockedButton } from './PokemonBlockedButton';

type PokemonPartyButtonProps = {
  pokemon: PokemonDetails;
};

export function PokemonPartyButton({ pokemon }: PokemonPartyButtonProps) {
  const party = usePartyMembership({ onChanged: useReloadPokemon() });

  const label = pokemon.inParty ? 'Remove from party' : 'Add to party';

  const testId = pokemon.inParty
    ? 'pokemon-remove-from-party-button'
    : 'pokemon-add-to-party-button';

  function getBlockedReason() {
    if (pokemon.inParty) {
      return party.hasOneMember
        ? 'Your party needs at least one Pokémon'
        : null;
    }

    return pokemon.isOnTradeHold ? TRADE_HOLD_REASON : null;
  }

  const blockedReason = getBlockedReason();

  return (
    <>
      {blockedReason ? (
        <PokemonBlockedButton
          reason={blockedReason}
          data-test={testId}
        >
          {label}
        </PokemonBlockedButton>
      ) : (
        <AppButton
          type="button"
          variant="outline"
          disabled={!party.data}
          loading={party.isChanging}
          data-test={testId}
          onClick={() =>
            pokemon.inParty
              ? party.askToRemovePokemon(pokemon)
              : party.addPokemon(pokemon)
          }
        >
          {label}
        </AppButton>
      )}
      {party.data ? (
        <>
          <PartyRemoveDialog
            open={party.isRemoveDialogOpen}
            onOpenChange={party.setIsRemoveDialogOpen}
            pokemonName={pokemon.name}
            loading={party.isChanging}
            onConfirm={() => party.removePokemon(pokemon)}
          />
          <PartySwapDialog
            open={party.isSwapDialogOpen}
            onOpenChange={party.setIsSwapDialogOpen}
            pokemonName={pokemon.name}
            members={party.data.members}
            loading={party.isChanging}
            onSwap={(leaving) => party.swapPokemon(pokemon, leaving)}
          />
        </>
      ) : null}
    </>
  );
}
