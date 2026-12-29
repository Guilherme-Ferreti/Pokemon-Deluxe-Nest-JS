import { IconLock } from '@tabler/icons-react';
import { useSession } from '@/app/auth/hooks/useSession';
import { AppButton } from '@/shared/components/form/AppButton';
import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import { IncubatorCard } from './IncubatorCard';

type IncubatorNotPurchasedCardProps = {
  index: number;
  price: number;
  loading: boolean;
  disabled: boolean;
  onPurchase: () => void;
};

export function IncubatorNotPurchasedCard({
  index,
  price,
  loading,
  disabled,
  onPurchase,
}: IncubatorNotPurchasedCardProps) {
  const session = useSession();

  const canAfford = (session.user?.money ?? 0) >= price;

  return (
    <IncubatorCard
      data-test={`incubator-${index}-card--not-purchased`}
      index={index}
      badge={{ icon: IconLock, text: 'Not purchased' }}
      picture={
        <div className="mx-auto flex size-12 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/40">
          <IconLock className="size-6 text-muted-foreground/70" />
        </div>
      }
      footer={
        <div className="flex flex-col items-center gap-3">
          <span
            className="text-sm"
            data-test={`incubator-${index}-card--not-purchased__price-indicator`}
          >
            {price === 0 ? (
              <span className="text-muted-foreground">Free</span>
            ) : (
              <MoneyAmount
                className="text-xs font-medium"
                amount={price}
              />
            )}
          </span>
          <AppButton
            type="button"
            variant="outline"
            size="sm"
            data-test={`incubator-${index}-card--not-purchased__purchase-button`}
            loading={loading}
            disabled={disabled || !canAfford}
            onClick={() => onPurchase()}
          >
            Purchase
          </AppButton>
        </div>
      }
    >
      This incubator has not been purchased yet
    </IncubatorCard>
  );
}
