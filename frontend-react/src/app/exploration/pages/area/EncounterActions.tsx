import { AppButton } from '@/shared/components/form/AppButton';

type EncounterActionsProps = {
  running: 'explore' | 'battle' | undefined;
  onBattle: () => void;
  onExplore: () => void;
};

export function EncounterActions({
  running,
  onBattle,
  onExplore,
}: EncounterActionsProps) {
  return (
    <>
      <AppButton
        type="button"
        size="lg"
        data-test="encounter-actions__battle-button"
        loading={running === 'battle'}
        disabled={!!running}
        onClick={() => onBattle()}
      >
        Battle
      </AppButton>
      <AppButton
        type="button"
        variant="outline"
        size="lg"
        data-test="encounter-actions__keep-exploring-button"
        loading={running === 'explore'}
        disabled={!!running}
        onClick={() => onExplore()}
      >
        Keep exploring
      </AppButton>
    </>
  );
}
