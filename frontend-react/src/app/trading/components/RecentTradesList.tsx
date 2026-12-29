import { formatTimeAgo } from '@/shared/lib/time';
import type { RecentTrade } from '../types/trade';
import { RecentTradeSentence } from './RecentTradeSentence';

type RecentTradesListProps = {
  trades: RecentTrade[];
};

export function RecentTradesList({ trades }: RecentTradesListProps) {
  return trades.length > 0 ? (
    <ul className="flex flex-col divide-y">
      {trades.map((trade) => (
        <li
          className="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-4 py-2 text-sm"
          key={trade.id}
          data-test={`recent-trades-card__trade-${trade.id}-item`}
        >
          <RecentTradeSentence trade={trade} />
          <span className="ml-auto text-xs text-muted-foreground">
            {formatTimeAgo(trade.tradedAt)}
          </span>
        </li>
      ))}
    </ul>
  ) : (
    <p
      className="px-4 py-4 text-sm text-muted-foreground"
      data-test="recent-trades-card__empty-state"
    >
      No trades yet. The first one shows up here.
    </p>
  );
}
