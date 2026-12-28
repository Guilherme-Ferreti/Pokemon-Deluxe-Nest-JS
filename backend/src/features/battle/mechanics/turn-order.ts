export const firstMoverChance = (level: number, opponentLevel: number) =>
  (100 * level) / (level + opponentLevel);
