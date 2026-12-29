import { QueryBus, QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq, isNotNull, isNull, lte } from 'drizzle-orm';
import { BattleStatus } from '../../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../../common/types/battle-type.enum.js';
import { ListingStatus } from '../../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../../common/types/offer-status.enum.js';
import { TowerRunStatus } from '../../../../common/types/tower-run-status.enum.js';
import { battles } from '../../../../database/schemas/battles.schema.js';
import { incubations } from '../../../../database/schemas/incubations.schema.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import { towerRuns } from '../../../../database/schemas/tower-runs.schema.js';
import type { Database } from '../../../../database/types.js';
import { CountClaimableQuery } from '../../../missions/queries/count-claimable/count-claimable.query.js';
import { countPendingOffers } from '../../../trading/utils/trade-queries.js';
import { GetWaitingQuery } from './get-waiting.query.js';

/** Everything that waits for the player to do something. */
@QueryHandler(GetWaitingQuery)
export class GetWaitingHandler implements IQueryHandler<GetWaitingQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly queryBus: QueryBus,
  ) {}

  async execute({ userId }: GetWaitingQuery) {
    const [
      isNewPlayer,
      battle,
      eggsToHatch,
      pokemonToCatch,
      { count: rewardsToClaim },
      listingsWithOffers,
      towerFloor,
    ] = await Promise.all([
      this.isNewPlayer(userId),
      this.findOngoingBattle(userId),
      this.countEggsToHatch(userId),
      this.countPokemonToCatch(userId),
      this.queryBus.execute(new CountClaimableQuery(userId)),
      this.listListingsWithOffers(userId),
      this.findTowerFloor(userId),
    ]);

    return {
      isNewPlayer,
      battle,
      eggsToHatch,
      pokemonToCatch,
      rewardsToClaim,
      listingsWithOffers,
      towerFloor: battle?.type === BattleType.BattleTower ? null : towerFloor,
    };
  }

  /** Ended battles are deleted after some days, so having none is not enough. */
  private async isNewPlayer(userId: string) {
    const [battleCount, pokemonCount] = await Promise.all([
      this.db.$count(battles, eq(battles.userId, userId)),
      this.db.$count(pokemon, eq(pokemon.userId, userId)),
    ]);

    return battleCount === 0 && pokemonCount <= 1;
  }

  private async findOngoingBattle(userId: string) {
    const [battle] = await this.db
      .select({ type: battles.type, state: battles.state })
      .from(battles)
      .where(
        and(
          eq(battles.userId, userId),
          eq(battles.status, BattleStatus.Ongoing),
        ),
      );

    if (!battle) return null;

    const { trainer, opponentSide } = battle.state;
    const { speciesId, isShiny } =
      opponentSide.combatants[opponentSide.activeIndex];

    const [opponentSpecies] = await this.db
      .select({ name: species.name })
      .from(species)
      .where(eq(species.id, speciesId));

    return {
      type: battle.type,
      trainerName: trainer?.name ?? null,
      opponent: { isShiny, species: opponentSpecies },
    };
  }

  private countEggsToHatch(userId: string) {
    return this.db.$count(
      incubations,
      and(
        eq(incubations.userId, userId),
        isNull(incubations.hatchedAt),
        lte(incubations.readyToHatchAt, new Date()),
      ),
    );
  }

  private countPokemonToCatch(userId: string) {
    return this.db.$count(
      incubations,
      and(
        eq(incubations.userId, userId),
        isNotNull(incubations.hatchedAt),
        isNull(incubations.caughtAt),
      ),
    );
  }

  private listListingsWithOffers(userId: string) {
    return this.db.query.tradeListings.findMany({
      columns: { id: true },
      with: {
        pokemon: {
          columns: { isShiny: true },
          with: { species: { columns: { name: true } } },
        },
        offers: {
          columns: { id: true },
          with: { user: { columns: { username: true } } },
          where: { status: OfferStatus.Pending },
          orderBy: { createdAt: 'desc' },
          limit: 1,
        },
      },
      extras: { pendingOfferCount: ({ id }) => countPendingOffers(id) },
      where: {
        userId,
        status: ListingStatus.Open,
        expiresAt: { gt: new Date() },
        offers: { status: OfferStatus.Pending },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  private async findTowerFloor(userId: string) {
    const [run] = await this.db
      .select({ floor: towerRuns.floor })
      .from(towerRuns)
      .where(
        and(
          eq(towerRuns.userId, userId),
          eq(towerRuns.status, TowerRunStatus.Active),
        ),
      );

    return run?.floor ?? null;
  }
}
