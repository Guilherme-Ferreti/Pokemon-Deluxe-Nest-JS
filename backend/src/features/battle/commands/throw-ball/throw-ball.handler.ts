import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { BattleStatus } from '../../../../common/types/battle-status.enum.js';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../config/game.config.js';
import {
  type Pokeball,
  pokeballs,
} from '../../../../database/schemas/pokeballs.schema.js';
import {
  type Species,
  species,
} from '../../../../database/schemas/species.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { InventoryService } from '../../../inventory/services/inventory.service.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { ensureBallCanBeThrown, throwBall } from '../../engine/throw-ball.js';
import type { Turn } from '../../engine/turn.js';
import {
  ballMultiplier,
  isGuaranteed,
} from '../../mechanics/ball-multiplier.js';
import { catchChance } from '../../mechanics/catch-chance.js';
import { Side } from '../../types/side.enum.js';
import { BattleCatchContextService } from '../../services/battle-catch-context.service.js';
import { BattleService } from '../../services/battle.service.js';
import { ThrowBallCommand } from './throw-ball.command.js';

type WildSpecies = Pick<Species, 'id' | 'genderRate' | 'catchRate'>;

@CommandHandler(ThrowBallCommand)
export class ThrowBallHandler implements ICommandHandler<ThrowBallCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly battleService: BattleService,
    private readonly battleCatchContextService: BattleCatchContextService,
    private readonly inventoryService: InventoryService,
    private readonly pokemonService: PokemonService,
  ) {}

  async execute({ userId, pokeballId }: ThrowBallCommand) {
    const ball = await this.findBall(pokeballId);

    await this.battleService.play(userId, async (turn, tx) => {
      ensureBallCanBeThrown(turn);

      await this.pokemonService.lockOwner(tx, userId);
      await this.pokemonService.ensureBoxHasRoom(tx, userId);
      await this.inventoryService.removeItem(tx, {
        userId,
        itemType: InventoryItemType.Pokeball,
        itemId: ball.id,
        quantity: 1,
      });

      const wildSpecies = await this.getWildSpecies(tx, turn);
      const chance = await this.catchChance(
        tx,
        userId,
        turn,
        ball,
        wildSpecies,
      );
      const status = throwBall(turn, ball.name, chance);

      if (status === BattleStatus.Caught) {
        await this.catchPokemon(tx, userId, turn, ball, wildSpecies);
      }

      return status;
    });
  }

  private async findBall(pokeballId: string) {
    const [ball] = await this.db
      .select({
        id: pokeballs.id,
        slug: pokeballs.slug,
        name: pokeballs.name,
        catchRateMultiplier: pokeballs.catchRateMultiplier,
      })
      .from(pokeballs)
      .where(eq(pokeballs.id, pokeballId));

    if (!ball) throw new NotFoundException('Poké Ball not found.');

    return ball;
  }

  private async getWildSpecies(
    tx: Transaction,
    turn: Turn,
  ): Promise<WildSpecies> {
    const { speciesId } = turn.active(Side.Opponent);
    const [wildSpecies] = await tx
      .select({
        id: species.id,
        genderRate: species.genderRate,
        catchRate: species.catchRate,
      })
      .from(species)
      .where(eq(species.id, speciesId));

    if (!wildSpecies) throw new Error(`Species ${speciesId} does not exist.`);

    return wildSpecies;
  }

  private async catchChance(
    tx: Transaction,
    userId: string,
    turn: Turn,
    ball: Pick<Pokeball, 'slug' | 'catchRateMultiplier'>,
    { id, catchRate }: WildSpecies,
  ): Promise<number> {
    if (isGuaranteed(ball)) return 100;
    if (catchRate === null) throw new Error(`Species ${id} has no catch rate.`);

    const { catching } = this.game;
    const context = await this.battleCatchContextService.getCatchContext(
      tx,
      userId,
      turn.state,
    );

    return catchChance(
      context.wild,
      catchRate,
      ballMultiplier(ball, context, catching),
      catching,
    );
  }

  private async catchPokemon(
    tx: Transaction,
    userId: string,
    turn: Turn,
    ball: Pick<Pokeball, 'id'>,
    wildSpecies: WildSpecies,
  ) {
    const { level, gender, isShiny } = turn.active(Side.Opponent);

    const { id } = await this.pokemonService.create(tx, {
      ownerId: userId,
      species: wildSpecies,
      pokeballId: ball.id,
      level,
      gender,
      isShiny,
      joinPartyIfRoom: true,
    });

    turn.state.caughtPokemonId = id;
  }
}
