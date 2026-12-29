import { useEffect } from 'react';
import { toast } from 'sonner';
import { setSessionMoney } from '@/app/auth/lib/session';
import { useApiData } from '@/shared/hooks/useApiData';
import { useRunningAction } from '@/shared/hooks/useRunningAction';
import { apiPost } from '@/shared/lib/api';
import { describeReward, isClaimable } from '../lib/missions';
import type { Mission, MissionReward, Missions } from '../types/missions';
import { setClaimableCount } from './useClaimableMissions';

/** Loads the missions, with the actions for the components of the page. */
export function useMissions() {
  const { data, hasFailed, reload } = useApiData<Missions>('/missions');
  const { running: busyId, run } = useRunningAction<string>(reload);

  const claim = (mission: Mission, acceptOverflow = false) =>
    run(mission.id, async () => {
      const { money, reward } = await apiPost<{
        money: number;
        reward: MissionReward;
      }>(`/missions/${mission.id}/claim`, { acceptOverflow });

      setSessionMoney(money);

      toast.success('Reward claimed', {
        description: `You got ${describeReward(reward)}.`,
      });

      await reload();
    });

  const reroll = (mission: Mission) =>
    run(mission.id, async () => {
      const { description } = await apiPost<{ description: string }>(
        `/missions/${mission.id}/reroll`,
        {},
      );

      toast.success('Mission rerolled', {
        description: `Your new mission: ${description}.`,
      });

      await reload();
    });

  useEffect(() => {
    if (!data) return;

    const missions = [
      ...data.dailies,
      ...data.streakBonuses,
      ...data.achievementGroups.flatMap(({ achievements }) => achievements),
    ];

    setClaimableCount(missions.filter(isClaimable).length);
  }, [data]);

  return { data, hasFailed, reload, actions: { busyId, claim, reroll } };
}
