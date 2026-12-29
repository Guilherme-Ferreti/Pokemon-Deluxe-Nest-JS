import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { TrainerRole } from '../../../../common/types/trainer-role.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import type { Database } from '../../../../database/types.js';
import { trainerPayout } from '../../../battle/mechanics/trainer-payout.js';
import { OngoingBattleService } from '../../../battle/services/ongoing-battle.service.js';
import { ListTrainersQuery } from './list-trainers.query.js';

@QueryHandler(ListTrainersQuery)
export class ListTrainersHandler implements IQueryHandler<ListTrainersQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly ongoingBattleService: OngoingBattleService,
  ) {}

  async execute({ userId }: ListTrainersQuery) {
    const [found, playerLevels, isBattleOngoing] = await Promise.all([
      this.findTrainers(),
      this.listPartyLevels(userId),
      this.ongoingBattleService.isBattleOngoing(this.db, userId),
    ]);

    const trainers = found.map((trainer) => {
      const trainerLevels = trainer.team.map(({ level }) => level);

      return {
        ...trainer,
        lowestLevel: Math.min(...trainerLevels),
        highestLevel: Math.max(...trainerLevels),
        estimatedPayout: trainerPayout(
          { fullPayout: trainer.payout, trainerLevels, playerLevels },
          this.game.trainers,
        ),
      };
    });

    return {
      trainers: trainers.toSorted(
        (a, b) =>
          a.lowestLevel - b.lowestLevel ||
          a.highestLevel - b.highestLevel ||
          a.name.localeCompare(b.name),
      ),
      isBattleOngoing,
    };
  }

  private findTrainers() {
    return this.db.query.trainers.findMany({
      columns: {
        id: true,
        slug: true,
        name: true,
        trainerClass: true,
        sprite: true,
        category: true,
        payout: true,
      },
      with: {
        team: {
          columns: { id: true, level: true, isShiny: true },
          with: {
            species: { columns: { name: true, types: true, portraits: true } },
          },
          orderBy: { position: 'asc' },
        },
      },
      where: { role: TrainerRole.Trainer, team: true },
    });
  }

  private async listPartyLevels(userId: string) {
    const party = await this.db
      .select({ level: pokemon.level })
      .from(pokemon)
      .where(and(eq(pokemon.userId, userId), eq(pokemon.inParty, true)));

    return party.map(({ level }) => level);
  }
}
