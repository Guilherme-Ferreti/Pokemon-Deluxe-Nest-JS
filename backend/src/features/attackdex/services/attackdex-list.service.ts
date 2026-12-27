import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, asc, desc, eq, ilike, inArray, or, sql } from 'drizzle-orm';
import { MoveTrait } from '../../../common/types/move-trait.enum.js';
import {
  buildPaginationData,
  paginationOffset,
} from '../../../common/utils/pagination.js';
import { moves } from '../../../database/schemas/moves.schema.js';
import type { Database } from '../../../database/types.js';
import type { ListMovesQuery } from '../schemas/list-moves-query.schema.js';

const PER_PAGE = 50;

@Injectable()
export class AttackdexListService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async listMoves(query: ListMovesQuery) {
    const where = this.buildFilters(query);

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
      .orderBy(this.buildSorting(query), asc(moves.name), asc(moves.id))
      .limit(PER_PAGE)
      .offset(paginationOffset({ page: query.page, perPage: PER_PAGE }));

    const total = await this.db.$count(moves, where);

    return buildPaginationData({
      page: query.page,
      perPage: PER_PAGE,
      total,
      rows,
    });
  }

  private buildSorting({ sort, dir }: ListMovesQuery) {
    return dir === 'desc'
      ? sql`${desc(moves[sort])} nulls last`
      : sql`${asc(moves[sort])} nulls first`;
  }

  private buildFilters(query: ListMovesQuery) {
    return and(
      query.search ? ilike(moves.name, `%${query.search}%`) : undefined,
      query.types?.length ? inArray(moves.type, query.types) : undefined,
      query.ailments?.length
        ? inArray(moves.ailment, query.ailments)
        : undefined,
      or(
        query.traits?.includes(MoveTrait.ZMove)
          ? eq(moves.isZMove, true)
          : undefined,
        query.traits?.includes(MoveTrait.DynamaxMove)
          ? eq(moves.isDynamaxMove, true)
          : undefined,
      ),
    );
  }
}
