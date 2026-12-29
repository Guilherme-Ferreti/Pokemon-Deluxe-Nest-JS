import { Query } from '@nestjs/cqrs';

export interface StarterRegion {
  name: string;
  starters: { slug: string; name: string; portrait: string | null }[];
}

export class ListStarterRegionsQuery extends Query<StarterRegion[]> {}
