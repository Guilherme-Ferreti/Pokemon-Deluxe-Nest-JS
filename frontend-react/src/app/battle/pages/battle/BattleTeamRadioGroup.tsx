import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { cn } from '@/shared/lib/utils';
import type { BattleTeamMember } from '../../types/battle';
import { PokemonDetailsButton } from './PokemonDetailsButton';
import { TeamRailMemberBody } from './TeamRailMemberBody';

type BattleTeamRadioGroupProps = {
  team: BattleTeamMember[];
  disabled?: boolean;
  hasDetailsButtons?: boolean;
  value: string | null;
  onValueChange: (value: string | null) => void;
};

export function BattleTeamRadioGroup({
  team,
  disabled,
  hasDetailsButtons,
  value,
  onValueChange,
}: BattleTeamRadioGroupProps) {
  const bench = team
    .map((member, index) => ({ member, index }))
    .filter(({ member }) => !member.isActive);

  return (
    <RadioGroup
      className="grid grid-cols-1 gap-2 @md:grid-cols-2 @2xl:grid-cols-3 @5xl:flex @5xl:flex-col"
      value={value}
      onValueChange={onValueChange}
      aria-label="Bench"
      disabled={disabled}
    >
      {bench.map(({ member, index }) => (
        <AppChoiceCard
          key={index}
          data-test={`battle-team-radio-group__pokemon-${index + 1}-radio`}
          value={String(index)}
          disabled={disabled || member.isFainted}
          leading={
            hasDetailsButtons && <PokemonDetailsButton pokemon={member} />
          }
        >
          {!hasDetailsButtons && (
            <SpeciesPortrait
              className={cn(
                'm-0.5 size-9 shrink-0',
                member.isFainted && 'grayscale',
              )}
              url={member.portrait}
              name={member.name}
            />
          )}
          <TeamRailMemberBody pokemon={member} />
        </AppChoiceCard>
      ))}
    </RadioGroup>
  );
}
