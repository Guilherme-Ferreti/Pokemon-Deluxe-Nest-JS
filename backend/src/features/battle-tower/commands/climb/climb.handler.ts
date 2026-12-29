import { Inject } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import {
  and,
  arrayContains,
  eq,
  exists,
  isNotNull,
  not,
  sql,
} from 'drizzle-orm';
import { BattleType } from '../../../../common/types/battle-type.enum.js';
import { SpeciesTrait } from '../../../../common/types/species-trait.enum.js';
import { random } from '../../../../common/utils/random.js';
import gameConfig from '../../../../config/game.config.js';
import { speciesBaseMoves } from '../../../../database/schemas/species-base-moves.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import { towerRuns } from '../../../../database/schemas/tower-runs.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { describeFloor } from '../../../battle/mechanics/tower-floor.js';
import { towerCombatants } from '../../../battle/mechanics/tower-team.js';
import { BattleStartTrainerService } from '../../../battle/services/battle-start-trainer.service.js';
import type { Opponent } from '../../../battle/services/battle-start.service.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { rollTowerOpponent } from '../../mechanics/tower-opponent-roll.js';
import { BattleTowerService } from '../../services/battle-tower.service.js';
import { ClimbCommand } from './climb.command.js';

const LEGENDARY_TRAITS = [SpeciesTrait.Legendary, SpeciesTrait.Mythical];

@CommandHandler(ClimbCommand)
export class ClimbHandler implements ICommandHandler<ClimbCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
    private readonly battleTowerService: BattleTowerService,
  ) {}

  async execute({ userId }: ClimbCommand) {
    await this.db.transaction(async (tx) => {
      const run = await this.battleTowerService.lockActiveRun(tx, userId);
      const opponent = await this.rollOpponent(tx, run.floor);

      const battleId = await this.battleStartTrainerService.startTrainerBattle(
        tx,
        userId,
        {
          type: BattleType.BattleTower,
          trainer: { id: null, name: opponent.name, payout: 0 },
          team: opponent.team,
          combatants: towerCombatants(run.team),
          healsAfter: false,
        },
      );

      await tx
        .update(towerRuns)
        .set({ battleId })
        .where(eq(towerRuns.id, run.id));
    });
  }

  private async rollOpponent(tx: Transaction, floorNumber: number) {
    const floor = describeFloor(floorNumber, this.game);
    const { name, team } = rollTowerOpponent(
      await this.listSpecies(tx, floor.allowsLegendaries),
      floor,
      this.game.pokemon,
      random,
    );
    const opponents: Opponent[] = [];

    for (const member of team) {
      opponents.push({
        ...member,
        moveIds: await this.pokemonService.listStartingMoveIds(
          tx,
          member.species.id,
        ),
      });
    }

    return { name, team: opponents };
  }

  private listSpecies(tx: Transaction, allowsLegendaries: boolean) {
    return tx
      .select({
        id: species.id,
        name: species.name,
        types: species.types,
        genderRate: species.genderRate,
      })
      .from(species)
      .where(
        and(
          isNotNull(species.wildMinLevel),
          exists(
            tx
              .select({ one: sql`1` })
              .from(speciesBaseMoves)
              .where(eq(speciesBaseMoves.speciesId, species.id)),
          ),
          ...(allowsLegendaries
            ? []
            : LEGENDARY_TRAITS.map((trait) =>
                not(arrayContains(species.traits, [trait])),
              )),
        ),
      );
  }
}
