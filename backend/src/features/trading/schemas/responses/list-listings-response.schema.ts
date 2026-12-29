import { paginated } from '../../../../common/schemas/paginated.schema.js';
import { marketListingSchema } from './market-listing.schema.js';

export const listListingsResponseSchema = paginated(marketListingSchema);
