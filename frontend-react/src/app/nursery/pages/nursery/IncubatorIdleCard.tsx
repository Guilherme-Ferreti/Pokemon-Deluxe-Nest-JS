import { IconCircleDashed, IconPokeball } from '@tabler/icons-react';
import { AppButton } from '@/shared/components/form/AppButton';
import { IncubatorCard } from './IncubatorCard';

type IncubatorIdleCardProps = {
  index: number;
  loading: boolean;
  disabled: boolean;
  onPlaceEgg: () => void;
};

export function IncubatorIdleCard({
  index,
  loading,
  disabled,
  onPlaceEgg,
}: IncubatorIdleCardProps) {
  return (
    <IncubatorCard
      data-test={`incubator-${index}-card--idle`}
      index={index}
      badge={{ icon: IconCircleDashed, text: 'Idle' }}
      picture={<IconPokeball className="mx-auto size-12 opacity-20" />}
      footer={
        <AppButton
          type="button"
          variant="outline"
          size="sm"
          data-test={`incubator-${index}-card--idle__place-egg-button`}
          loading={loading}
          disabled={disabled}
          onClick={() => onPlaceEgg()}
        >
          Place egg
        </AppButton>
      }
    >
      This incubator is empty
    </IncubatorCard>
  );
}
