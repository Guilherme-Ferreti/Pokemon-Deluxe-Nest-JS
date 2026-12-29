import type { PartyMember } from '../types/party';

type PartyMemberLevelProps = {
  member: PartyMember;
};

export function PartyMemberLevel({ member }: PartyMemberLevelProps) {
  return (
    <span className="text-xs text-muted-foreground tabular-nums">
      Lv {member.level} {member.boost > 0 && <>· +{member.boost}</>}
    </span>
  );
}
