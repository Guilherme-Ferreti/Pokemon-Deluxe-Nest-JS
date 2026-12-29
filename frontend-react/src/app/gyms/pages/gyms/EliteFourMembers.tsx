import { TrainerAvatar } from '@/shared/components/game/TrainerAvatar';
import { cn } from '@/shared/lib/utils';
import type { EliteFourMember } from '../../types/gym';

type EliteFourMembersProps = {
  members: EliteFourMember[];
  stage?: number;
};

export function EliteFourMembers({ members, stage }: EliteFourMembersProps) {
  const isBeaten = (index: number) => !!stage && index + 1 < stage;

  const isNext = (index: number) => index + 1 === stage;

  return (
    <ol className="flex flex-wrap gap-2">
      {members.map((member, index) => (
        <li
          className={cn(
            'flex flex-[1_1_7rem] flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center text-sm',
            isBeaten(index) && 'opacity-60',
            isNext(index) && 'border-primary ring-1 ring-primary',
          )}
          key={member.id}
          data-test={`elite-four-members__${index + 1}-item`}
        >
          <TrainerAvatar
            name={member.fullName}
            sprite={member.sprite}
          />
          <strong>{member.name}</strong>
          <span className="text-xs text-muted-foreground">
            {member.role === 'champion'
              ? 'Champion'
              : `Elite Four · ${index + 1}`}
          </span>
          {isBeaten(index) ? (
            <span className="text-xs">Beaten ✓</span>
          ) : (
            isNext(index) && <span className="text-xs font-medium">Next</span>
          )}
        </li>
      ))}
    </ol>
  );
}
