import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, inArray } from 'drizzle-orm';
import {
  type BattleState,
  battleStateSchema,
} from '../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { random } from '../../../common/utils/random.js';
import gameConfig from '../../../config/game.config.js';
import {
  type Battle,
  battles,
} from '../../../database/schemas/battles.schema.js';
import { moves } from '../../../database/schemas/moves.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { Turn } from '../engine/turn.js';
import { BattleAlreadyEndedException } from '../exceptions/battle-already-ended.exception.js';
import {
  BattleEventsService,
  type EndedBattle,
} from './battle-events.service.js';
import { BattleEliteFourRunService } from './battle-elite-four-run.service.js';
import { BattleExperienceService } from './battle-experience.service.js';
import { BattlePayoutService } from './battle-payout.service.js';
import { BattleTowerRunService } from './battle-tower-run.service.js';
import { BattleVictoryService } from './battle-victory.service.js';

@Injectable()
export class BattleService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleExperienceService: BattleExperienceService,
    private readonly battlePayoutService: BattlePayoutService,
    private readonly battleVictoryService: BattleVictoryService,
    private readonly battleEliteFourRunService: BattleEliteFourRunService,
    private readonly battleTowerRunService: BattleTowerRunService,
    private readonly battleEventsService: BattleEventsService,
  ) {}

  async play(
    userId: string,
    playTurn: (
      turn: Turn,
      tx: Transaction,
    ) => BattleStatus | Promise<BattleStatus>,
  ) {
    const endedBattle = await this.db.transaction(async (tx) => {
      const battle = await this.lockOngoingBattle(tx, userId);
      const turn = await this.loadTurn(tx, battle);
      const status = await playTurn(turn, tx);

      const ended =
        status === BattleStatus.Ongoing
          ? undefined
          : await this.settleBattle(tx, battle, turn, status);

      await tx
        .update(battles)
        .set({ status, state: turn.state })
        .where(eq(battles.id, battle.id));

      return ended;
    });

    if (endedBattle) {
      await this.battleEventsService.announceEnd(userId, endedBattle);
    }
  }

  private async settleBattle(
    tx: Transaction,
    { id, userId }: Battle,
    turn: Turn,
    status: BattleStatus,
  ): Promise<EndedBattle> {
    await this.battlePayoutService.payOut(tx, userId, turn, status);

    const isFirstWin = await this.battleVictoryService.recordVictory(
      tx,
      userId,
      turn.state,
      status,
    );

    await this.battleEliteFourRunService.advanceRun(tx, userId, turn, {
      id,
      status,
      isFirstWin,
    });
    await this.battleExperienceService.payExperience(tx, userId, turn, status);

    const clearedTowerFloor = await this.battleTowerRunService.advanceRun(
      tx,
      userId,
      turn,
      { id, status },
    );

    return { turn, status, clearedTowerFloor };
  }

  private async lockOngoingBattle(tx: Transaction, userId: string) {
    const [battle] = await tx
      .select()
      .from(battles)
      .where(
        and(
          eq(battles.userId, userId),
          eq(battles.status, BattleStatus.Ongoing),
        ),
      )
      .for('update');

    if (!battle) throw new BattleAlreadyEndedException();

    return battle;
  }

  private async loadTurn(tx: Transaction, { type, status, state }: Battle) {
    return new Turn({
      battle: { type, status, state: battleStateSchema.parse(state) },
      moves: await this.listMoves(tx, state),
      species: await this.listSpecies(tx, state),
      rules: this.game,
      random,
    });
  }

  private listMoves(
    tx: Transaction,
    { playerSide, opponentSide }: BattleState,
  ) {
    const combatants = [...playerSide.combatants, ...opponentSide.combatants];

    return tx
      .select({
        id: moves.id,
        name: moves.name,
        type: moves.type,
        power: moves.power,
        accuracy: moves.accuracy,
        ailment: moves.ailment,
        ailmentChance: moves.ailmentChance,
        flinchChance: moves.flinchChance,
        minHits: moves.minHits,
        maxHits: moves.maxHits,
        isZMove: moves.isZMove,
        isDynamaxMove: moves.isDynamaxMove,
      })
      .from(moves)
      .where(
        inArray(
          moves.id,
          combatants.flatMap(({ moveIds }) => moveIds),
        ),
      );
  }

  private listSpecies(
    tx: Transaction,
    { playerSide, opponentSide }: BattleState,
  ) {
    const combatants = [...playerSide.combatants, ...opponentSide.combatants];

    return tx
      .select({ id: species.id, name: species.name, traits: species.traits })
      .from(species)
      .where(
        inArray(
          species.id,
          combatants.map(({ speciesId }) => speciesId),
        ),
      );
  }
}
