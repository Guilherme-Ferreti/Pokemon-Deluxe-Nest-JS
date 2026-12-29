import { speciesSchema } from '../../../../database/schemas/species.schema.js';

export const areaSpeciesSchema = speciesSchema
  .pick({ slug: true, name: true, types: true, portraits: true })
  .transform(({ portraits, ...rest }) => ({
    ...rest,
    portrait: portraits.regular,
  }));
