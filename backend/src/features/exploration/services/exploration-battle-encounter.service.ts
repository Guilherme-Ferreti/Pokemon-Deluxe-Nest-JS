import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import { encounters } from '../../../database/schemas/encounters.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { BattleStartWildService } from '../../battle/services/battle-start-wild.service.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { NoEncounterException } from '../exceptions/no-encounter.exception.js';

@Injectable()
export class ExplorationBattleEncounterService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
    private readonly battleStartWildService: BattleStartWildService,
  ) {}

  async battleEncounter(userId: string) {
    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockOwner(tx, userId);

      const { id, area, ...wildPokemon } = await this.getEncounter(tx, userId);

      await this.battleStartWildService.startWildBattle(
        tx,
        userId,
        wildPokemon,
        area,
      );
      await tx.delete(encounters).where(eq(encounters.id, id));
    });
  }

  private async getEncounter(tx: Transaction, userId: string) {
    const encounter = await tx.query.encounters.findFirst({
      columns: {
        id: true,
        area: true,
        level: true,
        gender: true,
        isShiny: true,
      },
      with: { species: { columns: { id: true, name: true, types: true } } },
      where: { userId },
    });

    if (!encounter) throw new NoEncounterException();

    return encounter;
  }
}
