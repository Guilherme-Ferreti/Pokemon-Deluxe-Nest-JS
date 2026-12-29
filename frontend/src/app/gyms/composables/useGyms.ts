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
import type { Region } from '@/shared/lib/labels';
import type { EliteFourRegion, GymPartyPokemon, GymRegion } from '../types/gym';
import { useEliteFourRun } from './useEliteFourRun';

type GymActions = Reactive<{
  party: GymPartyPokemon[];
  isBattleOngoing: boolean;
  isChallenging: boolean;
  challenge: (leaderId: string, pokemonIds: string[]) => Promise<void>;
  eliteFour: ReturnType<typeof useEliteFourRun>;
  startEliteFour: () => Promise<void>;
  continueEliteFour: () => Promise<void>;
}>;

const actionsKey: InjectionKey<GymActions> = Symbol('gym-actions');

/** Loads the gyms of a region, and lets the components of the page challenge them. */
export function useGyms(region: () => Region) {
  const router = useRouter();
  const gyms = useApiData<GymRegion>(() => `/gyms/regions/${region()}`);
  const eliteFourRegion = useApiData<EliteFourRegion>(
    () => `/elite-four/regions/${region()}`,
  );
  const eliteFour = useEliteFourRun({
    onConflict: () => Promise.all([gyms.reload(), eliteFourRegion.reload()]),
  });
  const isChallenging = ref(false);

  // Until its own gyms are loaded, a region shows no gyms of another one.
  const data = computed(() =>
    gyms.data?.region === region() ? gyms.data : undefined,
  );
  const eliteFourData = computed(() =>
    eliteFourRegion.data?.region === region()
      ? eliteFourRegion.data
      : undefined,
  );

  async function challenge(leaderId: string, pokemonIds: string[]) {
    if (isChallenging.value) return;

    isChallenging.value = true;

    try {
      await apiPost(`/gyms/${leaderId}/challenge`, { pokemonIds });
      await router.push({ name: 'battle' });
    } catch (error) {
      if (error instanceof ApiConflictError) await gyms.reload();
    } finally {
      isChallenging.value = false;
    }
  }

  async function startEliteFour() {
    if (await eliteFour.start(region())) await router.push({ name: 'battle' });
  }

  async function continueEliteFour() {
    if (await eliteFour.continueRun()) await router.push({ name: 'battle' });
  }

  provide(
    actionsKey,
    reactive({
      party: computed(() => data.value?.party ?? []),
      isBattleOngoing: computed(() => !!data.value?.isBattleOngoing),
      isChallenging,
      challenge,
      eliteFour,
      startEliteFour,
      continueEliteFour,
    }),
  );

  return reactive({
    data,
    hasFailed: toRef(gyms, 'hasFailed'),
    reload: gyms.reload,
    eliteFour: {
      data: eliteFourData,
      hasFailed: toRef(eliteFourRegion, 'hasFailed'),
      reload: eliteFourRegion.reload,
    },
  });
}

export function useGymActions() {
  const actions = inject(actionsKey);

  if (!actions) throw new Error('The gyms are loaded by their page.');

  return actions;
}
