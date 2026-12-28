import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import type { Species } from '../../../database/schemas/species.schema.js';

export const isLegendaryOrMythical = ({ traits }: Pick<Species, 'traits'>) =>
  traits.includes(SpeciesTrait.Legendary) ||
  traits.includes(SpeciesTrait.Mythical);
