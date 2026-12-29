import { Query } from '@nestjs/cqrs';

export class ListLayoutSpritesQuery extends Query<string[]> {}
