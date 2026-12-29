import { Inject, NotFoundException } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { TowerTeamMember } from '../../../../common/types/tower-team-member.js';
import gameConfig from '../../../../config/game.config.js';
import { towerRuns } from '../../../../database/schemas/tower-runs.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { BattleTowerRunService } from '../../../battle/services/battle-tower-run.service.js';
import { PokemonOnTradeHoldException } from '../../../pokemon/exceptions/pokemon-on-trade-hold.exception.js';
import { displayName } from '../../../pokemon/mechanics/appearance.js';
import { calculateStats } from '../../../pokemon/mechanics/stats.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { TowerRunAlreadyActiveException } from '../../exceptions/tower-run-already-active.exception.js';
import { StartRunCommand } from './start-run.command.js';

type ChosenPokemon = Awaited<
  ReturnType<StartRunHandler['listChosenPokemon']>
>[number];

@CommandHandler(StartRunCommand)
export class StartRunHandler implements ICommandHandler<StartRunCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly pokemonService: PokemonService,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async execute({ userId, pokemonIds }: StartRunCommand) {
    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockOwner(tx, userId);

      if (await this.battleTowerRunService.findActiveRun(tx, userId)) {
        throw new TowerRunAlreadyActiveException();
      }

      const chosen = await this.listChosenPokemon(tx, userId, pokemonIds);

      const team = pokemonIds.map((pokemonId) => {
        const member = chosen.find(({ id }) => id === pokemonId);

        if (!member) throw new NotFoundException('Pokémon not found.');

        return this.createMember(member);
      });

      await tx.insert(towerRuns).values({ userId, team });
    });
  }

  private listChosenPokemon(
    tx: Transaction,
    userId: string,
    pokemonIds: string[],
  ) {
    return tx.query.pokemon.findMany({
      columns: {
        id: true,
        level: true,
        boost: true,
        isShiny: true,
        gender: true,
        isOnTradeHold: true,
      },
      with: {
        species: { columns: { id: true, name: true, types: true } },
        activePokemonMoves: {
          columns: { moveId: true },
          orderBy: { slot: 'asc' },
        },
      },
      where: { userId, id: { in: pokemonIds } },
    });
  }

  private createMember({
    id,
    species,
    isOnTradeHold,
    activePokemonMoves,
    ...member
  }: ChosenPokemon): TowerTeamMember {
    if (isOnTradeHold) {
      throw new PokemonOnTradeHoldException(
        displayName(species.name, member.isShiny),
      );
    }

    const { hp } = calculateStats(member, this.game.pokemon);

    return {
      ...member,
      pokemonId: id,
      speciesId: species.id,
      types: species.types,
      moveIds: activePokemonMoves.map(({ moveId }) => moveId),
      maxHp: hp,
      currentHp: hp,
      savedExperience: 0,
      payment: null,
    };
  }
}
