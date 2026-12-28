import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { and, eq } from 'drizzle-orm';
import type {
  BattleSide,
  BattleState,
} from '../../../common/schemas/battle-state.schema.js';
import { SpeciesTrait } from '../../../common/types/species-trait.enum.js';
import gameConfig from '../../../config/game.config.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import type { CatchContext } from '../mechanics/ball-multiplier.js';
import { isNight } from '../mechanics/catch-chance.js';

const MOON_STONE_SLUG = 'moon-stone';

const activeOf = ({ combatants, activeIndex }: BattleSide) =>
  combatants[activeIndex];

@Injectable()
export class BattleCatchContextService {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  async getCatchContext(
    db: Database | Transaction,
    userId: string,
    { turn, area, playerSide, opponentSide }: BattleState,
  ): Promise<CatchContext> {
    const wild = activeOf(opponentSide);
    const { traits, evolutions } = await this.getSpecies(db, wild.speciesId);

    return {
      turn,
      area,
      isNight: isNight(new Date(), this.game.catching),
      wild,
      active: activeOf(playerSide),
      isUltraBeast: traits.includes(SpeciesTrait.UltraBeast),
      evolvesWithMoonStone: evolutions.some(
        ({ evolutionItem }) => evolutionItem?.slug === MOON_STONE_SLUG,
      ),
      ownsSpecies: await this.ownsSpecies(db, userId, wild.speciesId),
    };
  }

  private async getSpecies(db: Database | Transaction, speciesId: string) {
    const species = await db.query.species.findFirst({
      columns: { traits: true },
      with: {
        evolutions: {
          columns: { id: true },
          with: { evolutionItem: { columns: { slug: true } } },
        },
      },
      where: { id: speciesId },
    });

    if (!species) throw new Error(`Species ${speciesId} does not exist.`);

    return species;
  }

  private async ownsSpecies(
    db: Database | Transaction,
    userId: string,
    speciesId: string,
  ) {
    const owned = await db.$count(
      pokemon,
      and(eq(pokemon.userId, userId), eq(pokemon.speciesId, speciesId)),
    );

    return owned > 0;
  }
}
