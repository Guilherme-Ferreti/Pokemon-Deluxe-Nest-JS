import { createSharedDataHook } from '@/shared/lib/shared-data';
import type { TradingRules } from '../types/trade';

export const useTradingRules =
  createSharedDataHook<TradingRules>('/trading/rules');
