import { IconPokeball } from '@tabler/icons-react';
import { PartyRemoveDialog } from '@/app/party/components/PartyRemoveDialog';
import { PartySwapDialog } from '@/app/party/components/PartySwapDialog';
import { usePartyMembership } from '@/app/party/hooks/usePartyMembership';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPagination } from '@/shared/components/list/AppPagination';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';
import { useBoxPokemon } from '../../hooks/useBoxPokemon';
import { PokemonCard } from './PokemonCard';

export function PokemonGrid() {
  const box = useBoxPokemon();

  const party = usePartyMembership({ onChanged: box.reload });

  const { selectedPokemon } = party;

  return box.hasFailed ? (
    <AppErrorState
      title="We couldn't load your box"
      data-test="pokemon-grid__error-state"
      icon={IconPokeball}
      onRetry={box.reload}
    />
  ) : !box.list ? (
    <AppSkeletonGroup
      className="grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] gap-4"
      label="Loading your box"
    >
      {Array.from({ length: 12 }, (_, index) => (
        <Skeleton
          className="h-52 rounded-xl"
          key={index}
        />
      ))}
    </AppSkeletonGroup>
  ) : box.list.data.length > 0 ? (
    <>
      <ul
        className={cn(
          'grid grid-cols-[repeat(auto-fill,minmax(16.25rem,1fr))] gap-4 transition-opacity',
          box.isLoading && 'opacity-60',
        )}
        aria-busy={box.isLoading}
        data-test="pokemon-grid"
      >
        {box.list.data.map((pokemon) => (
          <li key={pokemon.id}>
            <PokemonCard
              pokemon={pokemon}
              isLastInParty={pokemon.inParty && party.hasOneMember}
              canChangeParty={!!party.data && !party.isChanging}
              isChangingParty={
                party.isChanging && selectedPokemon?.id === pokemon.id
              }
              onAddToParty={() => party.addPokemon(pokemon)}
              onRemoveFromParty={() => party.askToRemovePokemon(pokemon)}
            />
          </li>
        ))}
      </ul>
      <AppPagination
        list={box.list}
        scrollToTop
      />
      {party.data && selectedPokemon ? (
        <>
          <PartyRemoveDialog
            open={party.isRemoveDialogOpen}
            onOpenChange={party.setIsRemoveDialogOpen}
            pokemonName={selectedPokemon.name}
            loading={party.isChanging}
            onConfirm={() => party.removePokemon(selectedPokemon)}
          />
          <PartySwapDialog
            open={party.isSwapDialogOpen}
            onOpenChange={party.setIsSwapDialogOpen}
            pokemonName={selectedPokemon.name}
            members={party.data.members}
            loading={party.isChanging}
            onSwap={(leaving) => party.swapPokemon(selectedPokemon, leaving)}
          />
        </>
      ) : null}
    </>
  ) : (
    <AppEmptyState
      title="No Pokémon in your box"
      description="Catch some Pokémon to see them here."
      data-test="pokemon-grid__empty-state"
      icon={IconPokeball}
    />
  );
}
