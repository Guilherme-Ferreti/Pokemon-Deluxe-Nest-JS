import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import type { Database } from '../../../../database/types.js';
import { BattleTowerRunService } from '../../../battle/services/battle-tower-run.service.js';
import { PartyCannotBeEmptyException } from '../../../party/exceptions/party-cannot-be-empty.exception.js';
import { PartyService } from '../../../party/services/party.service.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { PokemonLockedException } from '../../../pokemon/exceptions/pokemon-locked.exception.js';
import { ReleasePokemonCommand } from './release-pokemon.command.js';

@CommandHandler(ReleasePokemonCommand)
export class ReleasePokemonHandler implements ICommandHandler<ReleasePokemonCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
    private readonly partyService: PartyService,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async execute({ userId, pokemonId }: ReleasePokemonCommand) {
    await this.db.transaction(async (tx) => {
      const memberIds = await this.partyService.lockMemberIdsOutsideBattle(
        tx,
        userId,
      );
      const { name, isLocked, partyPosition } =
        await this.pokemonService.lockPokemonNotOnTradeHold(
          tx,
          userId,
          pokemonId,
        );

      if (isLocked) throw new PokemonLockedException(name);

      await this.battleTowerRunService.ensurePokemonIsNotInRun(tx, userId, {
        id: pokemonId,
        name,
      });

      if (partyPosition !== null && memberIds.length <= 1) {
        throw new PartyCannotBeEmptyException();
      }

      await tx.delete(pokemon).where(eq(pokemon.id, pokemonId));

      if (partyPosition !== null) {
        await this.partyService.closeGap(tx, userId, partyPosition);
      }
    });
  }
}
