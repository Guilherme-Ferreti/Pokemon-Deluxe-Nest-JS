import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { OnEvent } from '@nestjs/event-emitter';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import { MissionGoal } from '../../../common/types/mission-goal.enum.js';
import type { Database } from '../../../database/types.js';
import { BattleEndedEvent } from '../../battle/events/battle-ended.event.js';
import { TowerFloorClearedEvent } from '../../battle/events/tower-floor-cleared.event.js';
import { PokemonBoostedEvent } from '../../box/events/pokemon-boosted.event.js';
import { PokemonEvolvedEvent } from '../../box/events/pokemon-evolved.event.js';
import { TmTaughtEvent } from '../../box/events/tm-taught.event.js';
import { MoneySpentEvent } from '../../economy/events/money-spent.event.js';
import { EggHatchedEvent } from '../../nursery/events/egg-hatched.event.js';
import { PokemonCaughtEvent } from '../../pokemon/events/pokemon-caught.event.js';
import { PokemonLevelledUpEvent } from '../../pokemon/events/pokemon-levelled-up.event.js';
import { TradeCompletedEvent } from '../../trading/events/trade-completed.event.js';
import type { MissionAdvance } from '../mechanics/mission-progress.js';
import { AdvanceMissionsService } from '../services/advance-missions.service.js';
import { MissionStandingService } from '../services/mission-standing.service.js';

@Injectable()
export class MissionsListener {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly advanceMissionsService: AdvanceMissionsService,
    private readonly missionStandingService: MissionStandingService,
  ) {}

  /** A catch counts as winning the wild battle. */
  @OnEvent(BattleEndedEvent.name)
  async onBattleEnded({ userId, type, status }: BattleEndedEvent) {
    if (status !== BattleStatus.Won && status !== BattleStatus.Caught) return;

    const advances: MissionAdvance[] = [{ goal: MissionGoal.WinBattles }];

    if (type === BattleType.Wild) {
      advances.push({ goal: MissionGoal.WinWildBattles });
    } else if (type === BattleType.Trainer) {
      advances.push({ goal: MissionGoal.WinTrainerBattles });
    } else if (type === BattleType.Gym || type === BattleType.EliteFour) {
      advances.push(...(await this.listTrainerAdvances(userId)));
    }

    await this.advanceMissionsService.advanceMissions(userId, advances);
  }

  @OnEvent(TowerFloorClearedEvent.name)
  async onTowerFloorCleared({ userId, floor }: TowerFloorClearedEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.ClimbTowerFloors, amount: floor },
    ]);
  }

  @OnEvent(PokemonCaughtEvent.name)
  async onPokemonCaught({ userId, wildCatch }: PokemonCaughtEvent) {
    const goals = [
      MissionGoal.CatchPokemon,
      MissionGoal.CatchPokemonOfType,
      MissionGoal.CatchPokemonInArea,
      MissionGoal.CatchPokemonAtLevel,
    ];

    if (wildCatch.isShiny) goals.push(MissionGoal.CatchShiny);
    if (wildCatch.isLegendary) goals.push(MissionGoal.CatchLegendary);

    await this.advanceMissionsService.advanceMissions(
      userId,
      goals.map((goal) => ({ goal, wildCatch })),
    );
  }

  @OnEvent(EggHatchedEvent.name)
  async onEggHatched({ userId }: EggHatchedEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.HatchEggs },
    ]);
  }

  @OnEvent(PokemonLevelledUpEvent.name)
  async onPokemonLevelledUp({ userId, level }: PokemonLevelledUpEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.ReachLevel, amount: level },
    ]);
  }

  @OnEvent(PokemonBoostedEvent.name)
  async onPokemonBoosted({ userId, boost }: PokemonBoostedEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.ReachBoost, amount: boost },
    ]);
  }

  @OnEvent(PokemonEvolvedEvent.name)
  async onPokemonEvolved({ userId, isMega }: PokemonEvolvedEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.EvolvePokemon },
      ...(isMega ? [{ goal: MissionGoal.MegaEvolve }] : []),
    ]);
  }

  @OnEvent(TmTaughtEvent.name)
  async onTmTaught({ userId }: TmTaughtEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.TeachTms },
    ]);
  }

  @OnEvent(MoneySpentEvent.name)
  async onMoneySpent({ userId, amount }: MoneySpentEvent) {
    await this.advanceMissionsService.advanceMissions(userId, [
      { goal: MissionGoal.SpendMoney, amount },
    ]);
  }

  @OnEvent(TradeCompletedEvent.name)
  async onTradeCompleted({ sellerId, offererId }: TradeCompletedEvent) {
    for (const userId of [sellerId, offererId]) {
      await this.advanceMissionsService.advanceMissions(userId, [
        { goal: MissionGoal.MakeTrades },
      ]);
    }
  }

  private async listTrainerAdvances(userId: string): Promise<MissionAdvance[]> {
    const standing = await this.missionStandingService.getTrainerStanding(
      this.db,
      userId,
    );

    return [
      MissionGoal.BeatGym,
      MissionGoal.EarnRegionBadges,
      MissionGoal.BecomeChampion,
    ].map((goal) => ({
      goal,
      amount: standing[goal as keyof typeof standing],
    }));
  }
}
