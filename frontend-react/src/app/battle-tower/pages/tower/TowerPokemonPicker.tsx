import { IconPokeball, IconSearch } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppInput } from '@/shared/components/form/AppInput';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/utils';
import { useTowerPokemon } from '../../hooks/useTowerPokemon';
import type { TowerPokemon } from '../../types/tower';

type TowerPokemonPickerProps = {
  from: 'party' | 'box';
  teamSize: number;
  maxShown?: number;
  value: TowerPokemon[];
  onValueChange: (value: TowerPokemon[]) => void;
};

export function TowerPokemonPicker({
  from,
  teamSize,
  maxShown,
  value,
  onValueChange,
}: TowerPokemonPickerProps) {
  const pokemon = useTowerPokemon(from);

  const isPicked = ({ id }: TowerPokemon) => value.some((one) => one.id === id);

  const isDisabled = (member: TowerPokemon) =>
    !isPicked(member) && value.length >= teamSize;

  function togglePick(member: TowerPokemon) {
    onValueChange(
      isPicked(member)
        ? value.filter(({ id }) => id !== member.id)
        : [...value, member],
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <AppInput
        value={pokemon.search}
        onValueChange={pokemon.setSearch}
        type="search"
        name={`tower-${from}-search`}
        placeholder="Search your Pokémon..."
        icon={IconSearch}
      />
      {pokemon.hasFailed ? (
        <AppErrorState
          title="We couldn't load your Pokémon"
          data-test="tower-pokemon-picker__error-state"
          icon={IconPokeball}
          onRetry={pokemon.reload}
        />
      ) : !pokemon.list ? (
        <AppSkeletonGroup
          className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2"
          label="Loading your Pokémon"
        >
          {Array.from({ length: 6 }, (_, index) => (
            <Skeleton
              className="h-16 rounded-lg"
              key={index}
            />
          ))}
        </AppSkeletonGroup>
      ) : pokemon.list.length === 0 ? (
        <AppEmptyState
          title="No Pokémon found"
          data-test="tower-pokemon-picker__empty-state"
          description={
            from === 'party'
              ? 'Try another name, or look in your Box.'
              : 'Try another name, or pick from your party.'
          }
          icon={IconPokeball}
        />
      ) : (
        <>
          <ul
            className={cn(
              'grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-2 transition-opacity',
              pokemon.isLoading && 'opacity-60',
            )}
            data-test="tower-pokemon-picker__pokemon-list"
            aria-busy={pokemon.isLoading}
          >
            {pokemon.list.map((member, index) => (
              <li key={member.id}>
                <Field
                  className={cn(
                    'min-h-16 items-center gap-3 rounded-lg border bg-card p-3 transition-colors duration-200 motion-reduce:transition-none',
                    isPicked(member) && 'bg-muted ring-1 ring-primary',
                    isDisabled(member) && 'opacity-50',
                  )}
                  orientation="horizontal"
                >
                  <Checkbox
                    className="size-6 rounded-full"
                    id={`tower-pokemon-${member.id}`}
                    checked={isPicked(member)}
                    disabled={isDisabled(member)}
                    aria-label={`Pick ${member.name}`}
                    data-test={`tower-pokemon-picker__${from}-${index + 1}-checkbox`}
                    onCheckedChange={() => togglePick(member)}
                  >
                    <span className="text-xs font-bold tabular-nums">
                      {value.findIndex(({ id }) => id === member.id) + 1}
                    </span>
                  </Checkbox>
                  <FieldLabel
                    className={cn(
                      'flex min-w-0 flex-1 items-center gap-2 font-normal',
                      isDisabled(member)
                        ? 'cursor-not-allowed'
                        : 'cursor-pointer',
                    )}
                    htmlFor={`tower-pokemon-${member.id}`}
                  >
                    <SpeciesPortrait
                      className="size-8 shrink-0"
                      url={member.portrait}
                      name={member.name}
                    />
                    <span className="flex min-w-0 flex-col">
                      <PokemonDisplayName
                        className="font-semibold wrap-anywhere"
                        name={member.name}
                        gender={member.gender}
                      />
                      <span className="text-xs text-muted-foreground tabular-nums">
                        Lv {member.level}
                      </span>
                    </span>
                  </FieldLabel>
                </Field>
              </li>
            ))}
          </ul>
          {pokemon.list.length === maxShown && (
            <p className="text-sm text-muted-foreground">
              Showing your {maxShown} highest-level matches. Search by name to
              find others.
            </p>
          )}
        </>
      )}
    </div>
  );
}
