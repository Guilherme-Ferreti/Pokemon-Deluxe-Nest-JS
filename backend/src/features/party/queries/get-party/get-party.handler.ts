import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import gameConfig from '../../../../config/game.config.js';
import type { Database } from '../../../../database/types.js';
import { BattleOngoingService } from '../../../battle/services/battle-ongoing.service.js';
import { GetPartyQuery } from './get-party.query.js';

@QueryHandler(GetPartyQuery)
export class GetPartyHandler implements IQueryHandler<GetPartyQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async execute({ userId }: GetPartyQuery) {
    const [members, isBattleOngoing] = await Promise.all([
      this.listMembers(userId),
      this.battleOngoingService.isBattleOngoing(this.db, userId),
    ]);

    return {
      members,
      maxSize: this.game.user.maxPartySize,
      isBattleOngoing,
    };
  }

  private listMembers(userId: string) {
    return this.db.query.pokemon.findMany({
      columns: {
        id: true,
        gender: true,
        isShiny: true,
        level: true,
        boost: true,
      },
      with: {
        species: { columns: { name: true, types: true, portraits: true } },
      },
      where: { userId, inParty: true },
      orderBy: { partyPosition: 'asc' },
    });
  }
}
