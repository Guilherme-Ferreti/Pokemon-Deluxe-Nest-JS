import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { PokemonGenderIcon } from '@/shared/components/game/PokemonGenderIcon';
import type { PokemonGender } from '@/shared/lib/labels';

type EvolutionRequirementTextProps = {
  minLevel: number | null;
  evolutionItem: { name: string; sprite: string | null } | null;
  gender: PokemonGender | null;
  itemTestId?: string;
};

export function EvolutionRequirementText({
  minLevel,
  evolutionItem,
  gender,
  itemTestId,
}: EvolutionRequirementTextProps) {
  return (
    <span>
      {minLevel ? <>at level {minLevel}</> : null}{' '}
      {evolutionItem ? (
        <>
          using{' '}
          <span
            className="inline-block"
            data-test={itemTestId}
          >
            {evolutionItem.sprite ? (
              <ItemSprite
                className="size-6"
                name={evolutionItem.name}
                url={evolutionItem.sprite}
              />
            ) : null}{' '}
            {evolutionItem.name}
          </span>
        </>
      ) : null}
      {gender ? (
        <span className="inline-block">
          &nbsp;(
          <PokemonGenderIcon gender={gender} /> only)
        </span>
      ) : null}
    </span>
  );
}
