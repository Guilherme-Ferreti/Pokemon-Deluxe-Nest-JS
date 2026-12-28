export interface Random {
  chance(percentage: number): boolean;
  integer(min: number, max: number): number;
  float(min: number, max: number): number;
  pick<T>(items: readonly T[]): T;
}

export const random: Random = {
  chance: (percentage) => Math.random() * 100 < percentage,
  integer: (min, max) => min + Math.floor(Math.random() * (max - min + 1)),
  float: (min, max) => min + Math.random() * (max - min),
  pick: (items) => items[Math.floor(Math.random() * items.length)],
};
