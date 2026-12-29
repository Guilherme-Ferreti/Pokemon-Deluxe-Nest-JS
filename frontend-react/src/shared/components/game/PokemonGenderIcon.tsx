import {
  IconGenderFemale,
  IconGenderMale,
  IconQuestionMark,
} from '@tabler/icons-react';
import { pokemonGenderLabels, type PokemonGender } from '@/shared/lib/labels';

type PokemonGenderIconProps = {
  gender: PokemonGender;
};

export function PokemonGenderIcon({ gender }: PokemonGenderIconProps) {
  return (
    <>
      {gender === 'genderless' ? (
        <IconQuestionMark
          className="inline-block size-[1em] min-h-4 min-w-4 align-[-0.15em] text-foreground"
          aria-hidden="true"
        />
      ) : gender === 'male' ? (
        <IconGenderMale
          className="inline-block size-[1em] min-h-4 min-w-4 align-[-0.15em] text-[#4DA3FF]"
          aria-hidden="true"
        />
      ) : (
        gender === 'female' && (
          <IconGenderFemale
            className="inline-block size-[1em] min-h-4 min-w-4 align-[-0.15em] text-[#FF4D6D]"
            aria-hidden="true"
          />
        )
      )}
      <span className="sr-only">{pokemonGenderLabels[gender]}</span>
    </>
  );
}
