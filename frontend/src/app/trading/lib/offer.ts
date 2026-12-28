import type {
  OfferContents,
  TradeablePokemon,
  TradedItem,
  TradedPokemon,
} from '../types/trade';

export const describePokemon = ({
  name,
  level,
  boost,
}: Pick<TradedPokemon, 'name' | 'level' | 'boost'>) =>
  `${name} (Lv ${level}, +${boost})`;

export const describeItem = ({
  name,
  quantity,
}: Pick<TradedItem, 'name' | 'quantity'>) => `${quantity}x ${name}`;

export const describeOffered = ({ pokemon, items }: OfferContents) =>
  [...pokemon.map(({ name }) => name), ...items.map(describeItem)].join(' + ');

export function untradeableReason({
  isLocked,
  isOnTradeHold,
  isInBattle,
  isInTowerRun,
  isLastInParty,
}: TradeablePokemon): string | null {
  if (isLocked) return 'Locked';
  if (isOnTradeHold) return 'In a trade';
  if (isInBattle) return 'In a battle';
  if (isInTowerRun) return 'In a Tower run';

  return isLastInParty ? 'Last in party' : null;
}
