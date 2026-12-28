import type { PokemonType } from '@/shared/lib/labels';

const THRESHOLDS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

const thresholdLabels = (prefix: string): Record<string, string> =>
  Object.fromEntries(
    THRESHOLDS.map((value) => [value, `${prefix}${value} or more`]),
  );

export const minBoostLabels = thresholdLabels('+');
export const minLevelLabels = thresholdLabels('Lv ');
export const shinyLabels = { '1': 'Shiny' };

export type MarketFilters = {
  search: string;
  types: PokemonType[];
  isShiny: '' | '1';
  minBoost: string;
  minLevel: string;
};
