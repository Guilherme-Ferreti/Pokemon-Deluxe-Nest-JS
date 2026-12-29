import { speciesSchema } from '../../../../database/schemas/species.schema.js';

export const speciesSummarySchema = speciesSchema
  .pick({ slug: true, name: true, pokedexNumber: true, portraits: true })
  .transform(({ portraits, ...rest }) => ({
    ...rest,
    portrait: portraits.regular,
  }));
