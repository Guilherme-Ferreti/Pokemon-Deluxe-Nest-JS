import { Generation } from '../types/generation.enum.js';

const REGIONS: Record<Generation, string> = {
  [Generation.One]: 'Kanto',
  [Generation.Two]: 'Johto',
  [Generation.Three]: 'Hoenn',
  [Generation.Four]: 'Sinnoh',
  [Generation.Five]: 'Unova',
  [Generation.Six]: 'Kalos',
  [Generation.Seven]: 'Alola',
  [Generation.Eight]: 'Galar',
  [Generation.Nine]: 'Paldea',
};

export const regionOf = (generation: Generation) => REGIONS[generation];
