import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { MoveTrait } from '../../../../common/types/move-trait.enum.js';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../../common/utils/pagination.js';
import { moves } from '../../../../database/schemas/moves.schema.js';
import type { Database } from '../../../../database/types.js';
import type { ListMovesFilters } from '../../schemas/filters/list-moves-filters.schema.js';
import { ListMovesQuery } from './list-moves.query.js';

const PER_PAGE = 50;

@QueryHandler(ListMovesQuery)
export class ListMovesHandler implements IQueryHandler<ListMovesQuery> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ filters }: ListMovesQuery) {
    const where = this.buildFilters(filters);

    const rows = await this.db
      .select({
        id: moves.id,
        name: moves.name,
        type: moves.type,
        category: moves.category,
        power: moves.power,
        accuracy: moves.accuracy,
        ailment: moves.ailment,
        ailmentChance: moves.ailmentChance,
        flinchChance: moves.flinchChance,
        isZMove: moves.isZMove,
        isDynamaxMove: moves.isDynamaxMove,
      })
      .from(moves)
      .where(where)
      .orderBy(this.buildSorting(filters), asc(moves.name), asc(moves.id))
      .limit(PER_PAGE)
      .offset(paginationOffset({ page: filters.page, perPage: PER_PAGE }));

    const total = await this.db.$count(moves, where);

    return buildPaginationData({
      page: filters.page,
      perPage: PER_PAGE,
      total,
      rows,
    });
  }

  private buildSorting({ sort, dir }: ListMovesFilters) {
    return dir === 'desc'
      ? sql`${desc(moves[sort])} nulls last`
      : sql`${asc(moves[sort])} nulls first`;
  }

  private buildFilters(filters: ListMovesFilters) {
    return and(
      filters.search ? ilike(moves.name, `%${filters.search}%`) : undefined,
      filters.types?.length ? inArray(moves.type, filters.types) : undefined,
      filters.ailments?.length
        ? inArray(moves.ailment, filters.ailments)
        : undefined,
      or(
        filters.traits?.includes(MoveTrait.ZMove)
          ? eq(moves.isZMove, true)
          : undefined,
        filters.traits?.includes(MoveTrait.DynamaxMove)
          ? eq(moves.isDynamaxMove, true)
          : undefined,
      ),
    );
  }
}
