import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import gameConfig from '../../../../config/game.config.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import type { Database } from '../../../../database/types.js';
import { OngoingBattleService } from '../../../battle/services/ongoing-battle.service.js';
import { TowerRunService } from '../../../battle/services/tower-run.service.js';
import { ListTradeablePokemonQuery } from './list-tradeable-pokemon.query.js';

@QueryHandler(ListTradeablePokemonQuery)
export class ListTradeablePokemonHandler implements IQueryHandler<ListTradeablePokemonQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly ongoingBattleService: OngoingBattleService,
    private readonly towerRunService: TowerRunService,
  ) {}

  async execute({ userId, filters: { search } }: ListTradeablePokemonQuery) {
    const [candidates, partySize, idsInBattle, idsInTowerRun] =
      await Promise.all([
        this.findCandidates(userId, search),
        this.db.$count(
          pokemon,
          and(eq(pokemon.userId, userId), eq(pokemon.inParty, true)),
        ),
        this.ongoingBattleService.listPokemonIdsInBattle(this.db, userId),
        this.towerRunService.listPokemonIdsInRun(this.db, userId),
      ]);

    return candidates.map(({ inParty, ...candidate }) => ({
      ...candidate,
      isLastInParty: inParty && partySize <= 1,
      isInBattle: idsInBattle.includes(candidate.id),
      isInTowerRun: idsInTowerRun.includes(candidate.id),
    }));
  }

  private findCandidates(userId: string, search?: string) {
    return this.db.query.pokemon.findMany({
      columns: {
        id: true,
        gender: true,
        isShiny: true,
        level: true,
        boost: true,
        isLocked: true,
        isOnTradeHold: true,
        inParty: true,
      },
      with: {
        species: { columns: { name: true, types: true, portraits: true } },
      },
      where: {
        userId,
        ...(search && { species: { name: { ilike: `%${search}%` } } }),
      },
      orderBy: { partyPosition: 'asc', level: 'desc', id: 'asc' },
      limit: this.game.trading.candidatePickerSize,
    });
  }
}
