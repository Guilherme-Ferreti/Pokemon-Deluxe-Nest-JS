import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { inArray } from 'drizzle-orm';
import type { Area } from '../../../../common/types/area.enum.js';
import type { EncounterTrainer } from '../../../../common/types/encounter-trainer.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { OngoingBattleService } from '../../../battle/services/ongoing-battle.service.js';
import { AREA_TYPES } from '../../mechanics/area-types.js';
import { GetAreaQuery } from './get-area.query.js';

@QueryHandler(GetAreaQuery)
export class GetAreaHandler implements IQueryHandler<GetAreaQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly ongoingBattleService: OngoingBattleService,
  ) {}

  async execute({ userId, area }: GetAreaQuery) {
    const [encounter, isBattleOngoing] = await Promise.all([
      this.findEncounter(userId, area),
      this.ongoingBattleService.isBattleOngoing(this.db, userId),
    ]);

    return { slug: area, types: AREA_TYPES[area], isBattleOngoing, encounter };
  }

  private async findEncounter(userId: string, area: Area) {
    const encounter = await this.db.query.encounters.findFirst({
      columns: { level: true, gender: true, isShiny: true, trainer: true },
      with: {
        species: {
          columns: { name: true, types: true, sprites: true, traits: true },
        },
      },
      where: { userId, area },
    });

    if (!encounter) return null;

    const { trainer, species, level, gender, isShiny } = encounter;

    if (trainer) return this.describeTrainer(trainer);

    // The database makes sure that an encounter without a trainer has these.
    return {
      kind: 'pokemon' as const,
      species: species!,
      level: level!,
      gender: gender!,
      isShiny,
    };
  }

  private async describeTrainer({ team, ...trainer }: EncounterTrainer) {
    const teamSpecies = await this.db
      .select({
        id: species.id,
        name: species.name,
        portraits: species.portraits,
      })
      .from(species)
      .where(
        inArray(
          species.id,
          team.map(({ speciesId }) => speciesId),
        ),
      );

    return {
      kind: 'trainer' as const,
      ...trainer,
      team: team.map(({ speciesId, ...member }) => ({
        ...member,
        // Always found: species are never deleted.
        species: teamSpecies.find(({ id }) => id === speciesId)!,
      })),
    };
  }
}
