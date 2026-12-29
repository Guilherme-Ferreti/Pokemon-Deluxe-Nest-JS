import { cn, formatMoney } from '@/shared/lib/utils';

type MoneyAmountProps = {
  amount: number;
  className?: string;
};

export function MoneyAmount({ amount, className }: MoneyAmountProps) {
  const formattedAmount = formatMoney(amount);

  return (
    <span className={cn('tabular-nums', className)}>{formattedAmount}</span>
  );
}
