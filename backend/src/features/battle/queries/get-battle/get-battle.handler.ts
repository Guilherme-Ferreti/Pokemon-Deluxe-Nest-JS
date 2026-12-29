import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { minutes } from '@nestjs/throttler';
import { and, desc, eq, gt, gte, inArray, or } from 'drizzle-orm';
import type {
  BattleState,
  Combatant,
} from '../../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../../common/types/battle-type.enum.js';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';
import { battles } from '../../../../database/schemas/battles.schema.js';
import { inventoryItems } from '../../../../database/schemas/inventory-items.schema.js';
import { moves } from '../../../../database/schemas/moves.schema.js';
import { pokeballs } from '../../../../database/schemas/pokeballs.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { statMultipliers } from '../../../pokemon/mechanics/stats.js';
import { ballMultiplier } from '../../mechanics/ball-multiplier.js';
import { isFainted } from '../../mechanics/combatants.js';
import { isOpponentRevealed } from '../../mechanics/opponent-reveal.js';
import { battlePayout } from '../../mechanics/trainer-payout.js';
import { BattleCatchContextService } from '../../services/battle-catch-context.service.js';
import { BattleTowerDetailsService } from '../../services/battle-tower-details.service.js';
import { BattleTrainerDetailsService } from '../../services/battle-trainer-details.service.js';
import { GetBattleQuery } from './get-battle.query.js';

type LoadedMove = Awaited<ReturnType<GetBattleHandler['listMoves']>>[number];

type LoadedSpecies = Awaited<
  ReturnType<GetBattleHandler['listSpecies']>
>[number];

@QueryHandler(GetBattleQuery)
export class GetBattleHandler implements IQueryHandler<GetBattleQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleCatchContextService: BattleCatchContextService,
    private readonly battleTrainerDetailsService: BattleTrainerDetailsService,
    private readonly battleTowerDetailsService: BattleTowerDetailsService,
  ) {}

  async execute({ userId }: GetBattleQuery) {
    const battle = await this.findOngoingOrJustEnded(userId);

    if (!battle) throw new NotFoundException('Battle not found.');

    const { id, type, status, state } = battle;
    const { playerSide, opponentSide } = state;
    const combatants = [...playerSide.combatants, ...opponentSide.combatants];

    const [
      loadedSpecies,
      loadedMoves,
      ownedBalls,
      caughtPokemon,
      trainerDetails,
      towerRun,
    ] = await Promise.all([
      this.listSpecies(combatants),
      this.listMoves(combatants),
      type === BattleType.Wild && status === BattleStatus.Ongoing
        ? this.listBalls(userId, state)
        : [],
      this.findCaughtPokemon(userId, state),
      this.battleTrainerDetailsService.getTrainerDetails(userId, battle),
      this.battleTowerDetailsService.getTowerRun(battle),
    ]);

    const describe = (combatant: Combatant) =>
      this.describeCombatant(combatant, loadedSpecies, loadedMoves);

    return {
      ...state,
      ...trainerDetails,
      towerRun,
      id,
      type,
      status,
      team: playerSide.combatants.map((combatant, index) => ({
        ...describe(combatant),
        isActive: index === playerSide.activeIndex,
      })),
      opponentTeam: opponentSide.combatants.map((combatant, index) => ({
        ...describe(combatant),
        isActive: index === opponentSide.activeIndex,
        isRevealed: isOpponentRevealed(type, opponentSide, index),
      })),
      payout: battlePayout(battle, this.game.trainers),
      pokeballs: ownedBalls,
      caughtPokemon,
    };
  }

  private async findOngoingOrJustEnded(userId: string) {
    const shownSince = new Date(
      Date.now() - minutes(this.game.battle.endScreenMinutes),
    );

    const [battle] = await this.db
      .select({
        id: battles.id,
        type: battles.type,
        status: battles.status,
        state: battles.state,
      })
      .from(battles)
      .where(
        and(
          eq(battles.userId, userId),
          or(
            eq(battles.status, BattleStatus.Ongoing),
            gte(battles.updatedAt, shownSince),
          ),
        ),
      )
      .orderBy(desc(battles.createdAt))
      .limit(1);

    return battle;
  }

  private listSpecies(combatants: Combatant[]) {
    return this.db
      .select({
        id: species.id,
        name: species.name,
        sprites: species.sprites,
        portraits: species.portraits,
      })
      .from(species)
      .where(
        inArray(
          species.id,
          combatants.map(({ speciesId }) => speciesId),
        ),
      );
  }

  private listMoves(combatants: Combatant[]) {
    return this.db
      .select({
        id: moves.id,
        name: moves.name,
        type: moves.type,
        power: moves.power,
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

  private async listBalls(userId: string, state: BattleState) {
    const [owned, context] = await Promise.all([
      this.listOwnedBalls(userId),
      this.battleCatchContextService.getCatchContext(this.db, userId, state),
    ]);

    return owned.map((ball) => ({
      ...ball,
      multiplier: ballMultiplier(ball, context, this.game.catching),
    }));
  }

  private listOwnedBalls(userId: string) {
    return this.db
      .select({
        id: pokeballs.id,
        slug: pokeballs.slug,
        name: pokeballs.name,
        sprite: pokeballs.sprite,
        catchRateMultiplier: pokeballs.catchRateMultiplier,
        quantity: inventoryItems.quantity,
      })
      .from(inventoryItems)
      .innerJoin(pokeballs, eq(pokeballs.id, inventoryItems.itemId))
      .where(
        and(
          eq(inventoryItems.userId, userId),
          eq(inventoryItems.itemType, InventoryItemType.Pokeball),
          gt(inventoryItems.quantity, 0),
        ),
      );
  }

  private async findCaughtPokemon(
    userId: string,
    { caughtPokemonId }: BattleState,
  ) {
    if (!caughtPokemonId) return null;

    const caught = await this.db.query.pokemon.findFirst({
      columns: { id: true, inParty: true },
      with: { pokeball: { columns: { name: true } } },
      where: { id: caughtPokemonId, userId },
    });

    return caught ?? null;
  }

  private describeCombatant(
    combatant: Combatant,
    loadedSpecies: LoadedSpecies[],
    loadedMoves: LoadedMove[],
  ) {
    const ownSpecies = loadedSpecies.find(
      ({ id }) => id === combatant.speciesId,
    );

    if (!ownSpecies) {
      throw new Error(`Species ${combatant.speciesId} does not exist.`);
    }

    return {
      ...combatant,
      species: ownSpecies,
      statMultipliers: statMultipliers(combatant, this.game.pokemon),
      isFainted: isFainted(combatant),
      moves: combatant.moveIds.flatMap((moveId, index) => {
        const move = loadedMoves.find(({ id }) => id === moveId);

        return move ? { ...move, slot: index + 1 } : [];
      }),
    };
  }
}
