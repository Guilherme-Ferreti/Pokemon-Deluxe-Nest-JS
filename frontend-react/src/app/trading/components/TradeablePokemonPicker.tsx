import { IconPokeball, IconSearch } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppInput } from '@/shared/components/form/AppInput';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';
import { useTradeablePokemon } from '../hooks/useTradeablePokemon';
import { untradeableReason } from '../lib/offer';
import type { TradeablePokemon } from '../types/trade';

type TradeablePokemonPickerProps = {
  /** Leave out when picking one is what the picker is for. */
  selectedIds?: string[];
  isLimitReached?: boolean;
  onSelect: (pokemon: TradeablePokemon) => void;
};

export function TradeablePokemonPicker({
  selectedIds,
  isLimitReached,
  onSelect,
}: TradeablePokemonPickerProps) {
  const tradeable = useTradeablePokemon();

  const isSelected = ({ id }: TradeablePokemon) =>
    selectedIds?.includes(id) ?? false;

  return (
    <div className="flex flex-col gap-3">
      <AppInput
        value={tradeable.search}
        onValueChange={tradeable.setSearch}
        type="search"
        name="search"
        placeholder="Search your Pokémon..."
        icon={IconSearch}
      />
      {tradeable.hasFailed ? (
        <AppErrorState
          title="We couldn't load your Pokémon"
          data-test="tradeable-pokemon-picker__error-state"
          icon={IconPokeball}
          onRetry={tradeable.reload}
        />
      ) : !tradeable.list ? (
        <AppSkeletonGroup
          className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2"
          label="Loading your Pokémon"
        >
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton
              className="h-28 rounded-lg"
              key={index}
            />
          ))}
        </AppSkeletonGroup>
      ) : tradeable.list.length === 0 ? (
        <AppEmptyState
          title="No Pokémon found"
          description="Try another name."
          data-test="tradeable-pokemon-picker__empty-state"
          icon={IconPokeball}
        />
      ) : (
        <ul
          className={cn(
            'grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-2 transition-opacity',
            tradeable.isLoading && 'opacity-60',
          )}
          data-test="tradeable-pokemon-picker__pokemon-list"
          aria-busy={tradeable.isLoading}
        >
          {tradeable.list.map((pokemon) => (
            <li key={pokemon.id}>
              <button
                className="flex h-full w-full flex-col items-center gap-1 rounded-lg border bg-card p-3 text-center text-sm transition-colors not-disabled:hover:bg-muted disabled:opacity-50 aria-pressed:bg-muted aria-pressed:ring-1 aria-pressed:ring-primary"
                type="button"
                aria-pressed={selectedIds && isSelected(pokemon)}
                disabled={
                  untradeableReason(pokemon) !== null ||
                  (isLimitReached && !isSelected(pokemon))
                }
                data-test={`tradeable-pokemon-picker__pokemon-${pokemon.id}-button`}
                onClick={() => onSelect(pokemon)}
              >
                <SpeciesPortrait
                  className="size-10"
                  url={pokemon.portrait}
                  name={pokemon.name}
                />
                <PokemonDisplayName
                  className="font-semibold wrap-anywhere"
                  name={pokemon.name}
                  gender={pokemon.gender}
                />
                <span className="text-xs text-muted-foreground tabular-nums">
                  {untradeableReason(pokemon) ??
                    `Lv ${pokemon.level} · +${pokemon.boost}`}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
