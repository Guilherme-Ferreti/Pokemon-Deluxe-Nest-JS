import { Fragment } from 'react';
import { PlayerNameLink } from '@/shared/components/game/PlayerNameLink';
import { describeItem } from '../lib/offer';
import type { RecentTrade } from '../types/trade';
import { TradedPokemonBadge } from './TradedPokemonBadge';

type RecentTradeSentenceProps = {
  trade: RecentTrade;
};

export function RecentTradeSentence({ trade }: RecentTradeSentenceProps) {
  return (
    <span className="contents">
      <PlayerNameLink
        id={trade.sellerId}
        name={trade.sellerName}
      />{' '}
      traded <TradedPokemonBadge pokemon={trade.pokemon} /> to{' '}
      <PlayerNameLink
        id={trade.buyerId}
        name={trade.buyerName}
      />{' '}
      for{' '}
      {trade.offered.pokemon.map((pokemon, index) => (
        <Fragment key={index}>
          {index > 0 && <span>+</span>}
          <TradedPokemonBadge pokemon={pokemon} />
        </Fragment>
      ))}
      {trade.offered.items.map((item, index) => (
        <span key={item.itemId}>
          {index > 0 || trade.offered.pokemon.length > 0 ? '+ ' : ''}
          {describeItem(item)}
        </span>
      ))}
    </span>
  );
}
