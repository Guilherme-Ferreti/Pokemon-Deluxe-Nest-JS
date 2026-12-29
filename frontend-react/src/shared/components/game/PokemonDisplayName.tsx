import type { ComponentProps } from 'react';
import { PokemonGenderIcon } from '@/shared/components/game/PokemonGenderIcon';
import type { PokemonGender } from '@/shared/lib/labels';

type PokemonDisplayNameProps = ComponentProps<'span'> & {
  name: string;
  gender: PokemonGender;
  className?: string;
};

export function PokemonDisplayName({
  name,
  gender,
  className,
  ...props
}: PokemonDisplayNameProps) {
  const leadingWords = name.slice(0, name.lastIndexOf(' ') + 1);

  const lastWord = name.slice(name.lastIndexOf(' ') + 1);

  return (
    <span
      className={className}
      {...props}
    >
      {leadingWords}
      <span className="whitespace-nowrap">
        {lastWord}{' '}
        {gender !== 'genderless' && <PokemonGenderIcon gender={gender} />}
      </span>
    </span>
  );
}
