import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import gameConfig from '../../../../config/game.config.js';
import type { Database } from '../../../../database/types.js';
import { ListPokemonQuery } from './list-pokemon.query.js';

@QueryHandler(ListPokemonQuery)
export class ListPokemonHandler implements IQueryHandler<ListPokemonQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async execute({ userId, filters: { from, search } }: ListPokemonQuery) {
    return this.db.query.pokemon.findMany({
      columns: { id: true, gender: true, isShiny: true, level: true },
      with: { species: { columns: { name: true, portraits: true } } },
      where: {
        userId,
        inParty: from === 'party',
        isOnTradeHold: false,
        ...(search && { species: { name: { ilike: `%${search}%` } } }),
      },
      orderBy: { partyPosition: 'asc', level: 'desc', id: 'asc' },
      limit: this.game.battleTower.boxPickerSize,
    });
  }
}
