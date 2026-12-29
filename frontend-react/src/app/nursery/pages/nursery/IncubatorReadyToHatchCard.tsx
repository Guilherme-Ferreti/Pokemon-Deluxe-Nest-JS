import { IconCheck } from '@tabler/icons-react';
import { AppButton } from '@/shared/components/form/AppButton';
import { PokemonEggSprite } from '@/shared/components/game/PokemonEggSprite';
import { IncubatorCard } from './IncubatorCard';

type IncubatorReadyToHatchCardProps = {
  index: number;
  loading: boolean;
  disabled: boolean;
  onHatch: () => void;
};

export function IncubatorReadyToHatchCard({
  index,
  loading,
  disabled,
  onHatch,
}: IncubatorReadyToHatchCardProps) {
  return (
    <IncubatorCard
      data-test={`incubator-${index}-card--ready-to-hatch`}
      index={index}
      badge={{ icon: IconCheck, text: 'Ready to hatch' }}
      picture={<PokemonEggSprite className="mx-auto" />}
      footer={
        <AppButton
          type="button"
          variant="outline"
          size="sm"
          data-test={`incubator-${index}-card--ready-to-hatch__hatch-button`}
          loading={loading}
          disabled={disabled}
          onClick={() => onHatch()}
        >
          Hatch
        </AppButton>
      }
    >
      It's ready to hatch!
    </IncubatorCard>
  );
}
