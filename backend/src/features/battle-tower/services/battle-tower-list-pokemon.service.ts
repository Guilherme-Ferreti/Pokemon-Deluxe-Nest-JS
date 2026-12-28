import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import gameConfig from '../../../config/game.config.js';
import type { Database } from '../../../database/types.js';
import type { ListTowerPokemonQuery } from '../schemas/list-tower-pokemon-query.schema.js';

@Injectable()
export class BattleTowerListPokemonService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  listPokemon(userId: string, { from, search }: ListTowerPokemonQuery) {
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
