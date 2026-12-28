import {
  computed,
  inject,
  provide,
  reactive,
  ref,
  toRef,
  type InjectionKey,
  type Reactive,
} from 'vue';
import { useRouter } from 'vue-router';
import { useApiData } from '@/shared/composables/useApiData';
import { ApiConflictError, apiPost } from '@/shared/lib/api';
import type { TrainerList } from '../types/trainer';

type TrainerChallenge = Reactive<{
  isBlocked: boolean;
  challengedId: string | undefined;
  start: (trainerId: string) => Promise<void>;
}>;

const challengeKey: InjectionKey<TrainerChallenge> =
  Symbol('trainer-challenge');

/** Loads the trainers of the page, and lets its components challenge them. */
export function useTrainers() {
  const router = useRouter();
  const trainers = useApiData<TrainerList>(() => '/trainers');
  const challengedId = ref<string>();

  async function start(trainerId: string) {
    if (challengedId.value) return;

    challengedId.value = trainerId;

    try {
      await apiPost(`/trainers/${trainerId}/challenge`, {});
      await router.push({ name: 'battle' });
    } catch (error) {
      if (error instanceof ApiConflictError) await trainers.reload();
    } finally {
      challengedId.value = undefined;
    }
  }

  provide(
    challengeKey,
    reactive({
      isBlocked: computed(
        () => !!trainers.data?.isBattleOngoing || !!challengedId.value,
      ),
      challengedId,
      start,
    }),
  );

  return reactive({
    data: toRef(trainers, 'data'),
    hasFailed: toRef(trainers, 'hasFailed'),
    reload: trainers.reload,
  });
}

export function useTrainerChallenge() {
  const challenge = inject(challengeKey);

  if (!challenge) throw new Error('The trainers are loaded by their page.');

  return challenge;
}
