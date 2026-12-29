import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { Area } from '../../../../common/types/area.enum.js';
import { random } from '../../../../common/utils/random.js';
import gameConfig from '../../../../config/game.config.js';
import { encounters } from '../../../../database/schemas/encounters.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { BattleOngoingService } from '../../../battle/services/battle-ongoing.service.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import {
  type AreaSpecies,
  rollEncounter,
} from '../../mechanics/encounter-roll.js';
import { rollTrainer } from '../../mechanics/trainer-roll.js';
import { livesInArea } from '../../utils/lives-in-area.js';
import { ExploreAreaCommand } from './explore-area.command.js';

@CommandHandler(ExploreAreaCommand)
export class ExploreAreaHandler implements ICommandHandler<ExploreAreaCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly battleOngoingService: BattleOngoingService,
  ) {}

  /** A player has one encounter at a time, so the new one replaces the last. */
  async execute({ userId, area }: ExploreAreaCommand) {
    const areaSpecies = await this.listAreaSpecies(area);

    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockOwner(tx, userId);
      await this.battleOngoingService.ensureNoBattleIsOngoing(tx, userId);

      const encounter = { area, ...this.rollMeeting(areaSpecies) };

      await tx
        .insert(encounters)
        .values({ userId, ...encounter })
        .onConflictDoUpdate({ target: encounters.userId, set: encounter });
    });
  }

  private rollMeeting(areaSpecies: AreaSpecies[]) {
    if (random.chance(this.game.exploration.trainerChance)) {
      return {
        trainer: rollTrainer(areaSpecies, this.game, random),
        speciesId: null,
        level: null,
        gender: null,
        isShiny: false,
      };
    }

    return {
      trainer: null,
      ...rollEncounter(areaSpecies, this.game, random),
    };
  }

  private listAreaSpecies(area: Area) {
    return this.db
      .select({
        id: species.id,
        traits: species.traits,
        genderRate: species.genderRate,
        evolutionStage: species.evolutionStage,
        wildMinLevel: species.wildMinLevel,
        wildMaxLevel: species.wildMaxLevel,
      })
      .from(species)
      .where(livesInArea(area));
  }
}
