import { Injectable } from '@nestjs/common';
import type { BattleState } from '../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import { EventsService } from '../../../events/events.service.js';
import { PokemonCaughtEvent } from '../../pokemon/events/pokemon-caught.event.js';
import { PokemonLevelledUpEvent } from '../../pokemon/events/pokemon-levelled-up.event.js';
import type { Turn } from '../engine/turn.js';
import { BattleEndedEvent } from '../events/battle-ended.event.js';
import { TowerFloorClearedEvent } from '../events/tower-floor-cleared.event.js';
import { Side } from '../types/side.enum.js';

export interface EndedBattle {
  turn: Turn;
  status: BattleStatus;
  clearedTowerFloor?: number;
}

@Injectable()
export class BattleEventsService {
  constructor(private readonly eventsService: EventsService) {}

  async announceEnd(
    userId: string,
    { turn, status, clearedTowerFloor }: EndedBattle,
  ) {
    await this.eventsService.emit(
      new BattleEndedEvent(userId, turn.battle.type, status),
      ...this.catchEvents(userId, turn, status),
      ...this.levelEvents(userId, turn.state),
      ...(clearedTowerFloor
        ? [new TowerFloorClearedEvent(userId, clearedTowerFloor)]
        : []),
    );
  }

  private catchEvents(userId: string, turn: Turn, status: BattleStatus) {
    if (status !== BattleStatus.Caught) return [];

    const wild = turn.active(Side.Opponent);
    const { traits } = turn.speciesOf(wild);

    return [
      new PokemonCaughtEvent(userId, {
        types: wild.types,
        area: turn.state.area,
        level: wild.level,
        isShiny: wild.isShiny,
        isLegendary:
          traits.includes(SpeciesTrait.Legendary) ||
          traits.includes(SpeciesTrait.Mythical),
      }),
    ];
  }

  private levelEvents(userId: string, { experienceGains }: BattleState) {
    return experienceGains
      .filter(({ levelBefore, levelAfter }) => levelAfter > levelBefore)
      .map(({ levelAfter }) => new PokemonLevelledUpEvent(userId, levelAfter));
  }
}
