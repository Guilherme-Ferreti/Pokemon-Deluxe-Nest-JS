import { IconHistory } from '@tabler/icons-react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { Card } from '@/shared/components/ui/card';
import { formatDate } from '@/shared/lib/time';
import { TradeStatusBadge } from '../../components/TradeStatusBadge';
import type { MyTrades } from '../../types/trade';
import { FinishedListingSentence } from './FinishedListingSentence';
import { FinishedOfferSentence } from './FinishedOfferSentence';

type TradeHistoryListProps = {
  history: MyTrades['history'];
};

export function TradeHistoryList({ history }: TradeHistoryListProps) {
  return history.length > 0 ? (
    <Card className="gap-0 py-0">
      <ul
        className="flex flex-col divide-y"
        data-test="trade-history-list"
      >
        {history.map((entry) => (
          <li
            className="flex flex-wrap items-center gap-3 px-4 py-3"
            key={entry.id}
            data-test={`trade-history-list__entry-${entry.id}`}
          >
            <TradeStatusBadge status={entry.status} />
            <p className="min-w-0 flex-1 text-sm">
              {entry.kind === 'listing' ? (
                <FinishedListingSentence listing={entry} />
              ) : (
                <FinishedOfferSentence offer={entry} />
              )}
            </p>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatDate(entry.happenedAt)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  ) : (
    <AppEmptyState
      title="Nothing finished yet"
      description="Trades, cancelled and expired listings, and offers that ended show up here."
      data-test="trade-history-list__empty-state"
      icon={IconHistory}
    />
  );
}
