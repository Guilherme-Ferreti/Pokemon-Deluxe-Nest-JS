import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { inArray } from 'drizzle-orm';
import type { Area } from '../../../common/types/area.enum.js';
import type { EncounterTrainer } from '../../../common/types/encounter-trainer.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database } from '../../../database/types.js';
import { BattleOngoingService } from '../../battle/services/battle-ongoing.service.js';
import { AREA_TYPES } from '../mechanics/area-types.js';

@Injectable()
export class ExplorationGetAreaService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  async getArea(userId: string, area: Area) {
    const [encounter, isBattleOngoing] = await Promise.all([
      this.findEncounter(userId, area),
      this.battleOngoingService.isBattleOngoing(this.db, userId),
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

    const { trainer, ...wildPokemon } = encounter;

    return trainer
      ? this.describeTrainer(trainer)
      : { kind: 'pokemon', ...wildPokemon };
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
      kind: 'trainer',
      ...trainer,
      team: team.map(({ speciesId, ...member }) => ({
        ...member,
        species: teamSpecies.find(({ id }) => id === speciesId),
      })),
    };
  }
}
