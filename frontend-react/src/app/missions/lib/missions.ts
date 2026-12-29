import { formatMoney } from '@/shared/lib/utils';
import type { Mission, MissionReward } from '../types/missions';

const listFormatter = new Intl.ListFormat('en', { type: 'conjunction' });

export const isClaimable = ({ isCompleted, isClaimed }: Mission) =>
  isCompleted && !isClaimed;

export function describeReward({ money, items }: MissionReward) {
  const labels = items.map(({ label }) => label);

  return listFormatter.format(
    money > 0 ? [formatMoney(money), ...labels] : labels,
  );
}
