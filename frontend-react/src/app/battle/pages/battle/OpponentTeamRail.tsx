import { IconInfoCircle } from '@tabler/icons-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';
import { cn } from '@/shared/lib/utils';
import type { BattleOpponentTeamMember, BattleType } from '../../types/battle';
import { PokemonDetailsButton } from './PokemonDetailsButton';
import { TeamRailGroup } from './TeamRailGroup';
import { TeamRailMemberBody } from './TeamRailMemberBody';

type OpponentTeamRailProps = {
  trainerName: string;
  team: BattleOpponentTeamMember[];
  type: BattleType;
  className?: string;
};

export function OpponentTeamRail({
  trainerName,
  team,
  type,
  className,
}: OpponentTeamRailProps) {
  const hint =
    type === 'gym' || type === 'elite-four'
      ? "Pokémon are revealed as they're sent out."
      : 'The whole team is shown from the start.';

  function getGroups() {
    const members = team.map((member, index) => ({ member, index }));

    return [
      {
        heading: 'In battle',
        members: members.filter(({ member }) => member.isActive),
      },
      {
        heading: 'Rest of the team',
        members: members.filter(({ member }) => !member.isActive),
      },
    ].filter((group) => group.members.length > 0);
  }

  const groups = getGroups();

  return (
    <Card
      className={className}
      data-test="opponent-team-rail"
    >
      <CardHeader>
        <CardTitle className="flex items-center gap-1.5">
          {trainerName}'s team{' '}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                className="rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none"
                type="button"
                data-test="opponent-team-rail__info-button"
                aria-label={`About ${trainerName}'s team: ${hint}`}
              >
                <IconInfoCircle
                  className="size-4"
                  aria-hidden="true"
                />
              </button>
            </TooltipTrigger>
            <TooltipContent>{hint}</TooltipContent>
          </Tooltip>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {groups.map((group) => (
          <TeamRailGroup
            key={group.heading}
            heading={group.heading}
          >
            <ul className="flex flex-col gap-2">
              {group.members.map(({ member, index }) => (
                <li
                  className={cn(
                    'flex items-center gap-2 rounded-lg border border-border py-2 pr-2.5 pl-2',
                    member.isRevealed ? 'bg-card' : 'border-dashed bg-muted',
                  )}
                  key={index}
                  data-test={`opponent-team-rail__pokemon-${index + 1}`}
                >
                  {member.isRevealed ? (
                    <>
                      <PokemonDetailsButton pokemon={member} />
                      <TeamRailMemberBody
                        className={cn(member.isFainted && 'opacity-50')}
                        pokemon={member}
                      />
                    </>
                  ) : (
                    <span className="flex min-h-10 items-center pl-12 text-sm font-semibold text-muted-foreground">
                      Not sent out yet
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </TeamRailGroup>
        ))}
      </CardContent>
    </Card>
  );
}
