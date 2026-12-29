import { IconPokeball } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import { cn } from '@/shared/lib/utils';
import type { GymPartyPokemon } from '../../types/gym';

type GymTeamPickerProps = {
  party: GymPartyPokemon[];
  maxSize: number;
  value: string[];
  onValueChange: (value: string[]) => void;
};

export function GymTeamPicker({
  party,
  maxSize,
  value,
  onValueChange,
}: GymTeamPickerProps) {
  const isPicked = (pokemonId: string) => value.includes(pokemonId);

  const isDisabled = (pokemonId: string) =>
    !isPicked(pokemonId) && value.length >= maxSize;

  function togglePick(pokemonId: string) {
    onValueChange(
      isPicked(pokemonId)
        ? value.filter((pickedId) => pickedId !== pokemonId)
        : [...value, pokemonId],
    );
  }

  return party.length > 0 ? (
    <ul
      className="flex flex-col gap-1.5"
      data-test="gym-team-picker"
    >
      {party.map((pokemon, index) => (
        <li key={pokemon.id}>
          <Field
            className={cn(
              'min-h-10 items-center gap-3 rounded-lg border bg-card p-3 transition-colors duration-200 motion-reduce:transition-none',
              isPicked(pokemon.id) && 'bg-muted ring-1 ring-primary',
              isDisabled(pokemon.id) && 'opacity-50',
            )}
            orientation="horizontal"
          >
            <Checkbox
              className="size-6 rounded-full"
              id={`gym-team-picker-${pokemon.id}`}
              checked={isPicked(pokemon.id)}
              disabled={isDisabled(pokemon.id)}
              aria-label={`Pick ${pokemon.name}`}
              data-test={`gym-team-picker__pokemon-${index + 1}-checkbox`}
              onCheckedChange={() => togglePick(pokemon.id)}
            >
              <span className="text-xs font-bold tabular-nums">
                {value.indexOf(pokemon.id) + 1}
              </span>
            </Checkbox>
            <FieldLabel
              className={cn(
                'flex flex-1 items-center gap-3 font-normal',
                isDisabled(pokemon.id)
                  ? 'cursor-not-allowed'
                  : 'cursor-pointer',
              )}
              htmlFor={`gym-team-picker-${pokemon.id}`}
            >
              <SpeciesPortrait
                className="size-8"
                url={pokemon.portrait}
                name={pokemon.name}
              />
              <span className="flex flex-col">
                <PokemonDisplayName
                  className="font-semibold"
                  name={pokemon.name}
                  gender={pokemon.gender}
                />
                <span className="text-xs text-muted-foreground tabular-nums">
                  Lv {pokemon.level}
                </span>
              </span>
            </FieldLabel>
          </Field>
        </li>
      ))}
    </ul>
  ) : (
    <AppEmptyState
      title="Your party is empty"
      description="Add Pokémon to your party to challenge a gym."
      icon={IconPokeball}
    />
  );
}
