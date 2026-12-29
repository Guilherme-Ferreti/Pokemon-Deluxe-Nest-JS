import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import type { MissionReward } from '../../types/missions';

type MissionRewardListProps = {
  reward: MissionReward;
};

export function MissionRewardList({ reward }: MissionRewardListProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
      <span className="text-muted-foreground">Reward:</span>
      {reward.money > 0 && (
        <MoneyAmount
          className="font-medium"
          amount={reward.money}
        />
      )}
      {reward.items.map((item) => (
        <span
          className="inline-flex items-center gap-1"
          key={item.label}
        >
          {item.sprite ? (
            <ItemSprite
              className="size-6"
              name={item.label}
              url={item.sprite}
            />
          ) : null}{' '}
          {item.label}
        </span>
      ))}
    </div>
  );
}
