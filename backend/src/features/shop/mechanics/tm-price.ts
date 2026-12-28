import type { Move } from '../../../database/schemas/moves.schema.js';

type TmPrices = {
  statusMove: number;
  byMinPower: { minPower: number; price: number }[];
};

export function tmPrice({ power }: Pick<Move, 'power'>, prices: TmPrices) {
  if (power === null) return prices.statusMove;

  const tier = prices.byMinPower.find(({ minPower }) => power >= minPower);

  if (!tier) throw new Error(`No TM price is set for a power of ${power}.`);

  return tier.price;
}
