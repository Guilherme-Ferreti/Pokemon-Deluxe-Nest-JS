import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, asc, eq, inArray } from 'drizzle-orm';
import type { ExperienceGain } from '../../../common/schemas/battle-state.schema.js';
import type { BattleStatus } from '../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import gameConfig from '../../../config/game.config.js';
import {
  type Pokemon,
  pokemon,
} from '../../../database/schemas/pokemon.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Transaction } from '../../../database/types.js';
import { gainExperience } from '../../pokemon/mechanics/experience.js';
import { logExperienceGains } from '../engine/log-experience-gains.js';
import type { Turn } from '../engine/turn.js';
import {
  type EarnedExperience,
  earnedExperience,
  sharedExperience,
} from '../mechanics/earned-experience.js';

type Earner = Pick<Pokemon, 'id' | 'level' | 'experience'>;

@Injectable()
export class BattleExperienceService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async payExperience(
    tx: Transaction,
    userId: string,
    turn: Turn,
    status: BattleStatus,
  ) {
    const { state } = turn;
    const { type } = turn.battle;
    const battle = { type, status, state };

    const earned = earnedExperience(battle, this.game.experience);

    if (type === BattleType.BattleTower) {
      state.experienceGains = earned.map((share) => this.unpaid(turn, share));

      return;
    }

    if (await this.isXpShareEnabled(tx, userId)) {
      earned.push(...sharedExperience(battle, this.game.experience));
    }

    const earners = await this.lockEarners(tx, userId, turn);

    for (const share of earned) {
      const { pokemonId } = state.playerSide.combatants[share.combatantIndex];
      const earner = earners.find(({ id }) => id === pokemonId);

      if (earner) {
        state.experienceGains.push(await this.pay(tx, earner, share));
      }
    }

    logExperienceGains(turn);
  }

  private unpaid(
    { state }: Turn,
    { combatantIndex, amount, isFromExperienceShare }: EarnedExperience,
  ): ExperienceGain {
    const { level } = state.playerSide.combatants[combatantIndex];

    return {
      combatantIndex,
      earnedExperience: amount,
      levelBefore: level,
      levelAfter: level,
      isFromExperienceShare,
      isAtMaxLevel: false,
    };
  }

  private async isXpShareEnabled(tx: Transaction, userId: string) {
    const [user] = await tx
      .select({ isXpShareEnabled: users.isXpShareEnabled })
      .from(users)
      .where(eq(users.id, userId));

    return user.isXpShareEnabled;
  }

  private lockEarners(
    tx: Transaction,
    userId: string,
    { state }: Turn,
  ): Promise<Earner[]> {
    const pokemonIds = state.playerSide.combatants.flatMap(
      ({ pokemonId }) => pokemonId ?? [],
    );

    return tx
      .select({
        id: pokemon.id,
        level: pokemon.level,
        experience: pokemon.experience,
      })
      .from(pokemon)
      .where(and(eq(pokemon.userId, userId), inArray(pokemon.id, pokemonIds)))
      .orderBy(asc(pokemon.id))
      .for('update');
  }

  private async pay(
    tx: Transaction,
    earner: Earner,
    { combatantIndex, amount, isFromExperienceShare }: EarnedExperience,
  ): Promise<ExperienceGain> {
    const after = gainExperience(earner.experience, amount, this.game.pokemon);

    await tx.update(pokemon).set(after).where(eq(pokemon.id, earner.id));

    return {
      combatantIndex,
      earnedExperience: after.experience - earner.experience,
      levelBefore: earner.level,
      levelAfter: after.level,
      isFromExperienceShare,
      isAtMaxLevel: amount > 0 && earner.level === this.game.pokemon.maxLevel,
    };
  }
}
