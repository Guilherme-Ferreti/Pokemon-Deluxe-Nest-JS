import {
  inject,
  provide,
  reactive,
  ref,
  watch,
  type InjectionKey,
  type Reactive,
  type Ref,
} from 'vue';
import { toast } from 'vue-sonner';
import { useSession } from '@/app/auth/composables/useSession';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import { describeReward, isClaimable } from '../lib/missions';
import type { Mission, MissionReward, Missions } from '../types/missions';
import { useClaimableMissions } from './useClaimableMissions';

type MissionActions = Reactive<{
  /** The mission being claimed or rerolled. */
  busyId: Ref<string | undefined>;
  claim: (mission: Mission, acceptOverflow?: boolean) => Promise<void>;
  reroll: (mission: Mission) => Promise<void>;
}>;

const actionsKey: InjectionKey<MissionActions> = Symbol('mission-actions');

/** Loads the missions, and lets the components of the page claim and reroll them. */
export function useMissions() {
  const session = useSession();
  const claimableMissions = useClaimableMissions();
  const missions = useApiData<Missions>(() => '/missions');
  const busyId = ref<string>();

  async function act({ id }: Mission, request: () => Promise<void>) {
    if (busyId.value) return;

    busyId.value = id;

    try {
      await request();
      await missions.reload();
    } catch (error) {
      if (error instanceof ApiConflictError) await missions.reload();
    } finally {
      busyId.value = undefined;
    }
  }

  const claim = (mission: Mission, acceptOverflow = false) =>
    act(mission, async () => {
      const { money, reward } = await apiPost<{
        money: number;
        reward: MissionReward;
      }>(`/missions/${mission.id}/claim`, { acceptOverflow });

      if (session.user) session.setSessionUser({ ...session.user, money });

      toast.success('Reward claimed', {
        description: `You got ${describeReward(reward)}.`,
      });
    });

  const reroll = (mission: Mission) =>
    act(mission, async () => {
      const { description } = await apiPost<{ description: string }>(
        `/missions/${mission.id}/reroll`,
        {},
      );

      toast.success('Mission rerolled', {
        description: `Your new mission: ${description}.`,
      });
    });

  watch(
    () => missions.data,
    (data) => {
      if (!data) return;

      claimableMissions.setCount(
        [
          ...data.dailies,
          ...data.streakBonuses,
          ...data.achievementGroups.flatMap(({ achievements }) => achievements),
        ].filter(isClaimable).length,
      );
    },
  );

  provide(actionsKey, reactive({ busyId, claim, reroll }));

  return missions;
}

export function useMissionActions() {
  const actions = inject(actionsKey);

  if (!actions) throw new Error('The missions are loaded by their page.');

  return actions;
}
