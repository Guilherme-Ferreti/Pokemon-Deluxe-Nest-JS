import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq } from 'drizzle-orm';
import type { Area } from '../../../../common/types/area.enum.js';
import type { EncounterTrainer } from '../../../../common/types/encounter-trainer.js';
import { encounters } from '../../../../database/schemas/encounters.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database, Transaction } from '../../../../database/types.js';
import { BattleStartTrainerService } from '../../../battle/services/battle-start-trainer.service.js';
import type { Opponent } from '../../../battle/services/battle-start.service.js';
import { BattleStartWildService } from '../../../battle/services/battle-start-wild.service.js';
import { PokemonService } from '../../../pokemon/services/pokemon.service.js';
import { NoEncounterException } from '../../exceptions/no-encounter.exception.js';
import { BattleEncounterCommand } from './battle-encounter.command.js';

type Encounter = Awaited<ReturnType<BattleEncounterHandler['getEncounter']>>;

@CommandHandler(BattleEncounterCommand)
export class BattleEncounterHandler implements ICommandHandler<BattleEncounterCommand> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly pokemonService: PokemonService,
    private readonly battleStartWildService: BattleStartWildService,
    private readonly battleStartTrainerService: BattleStartTrainerService,
  ) {}

  async execute({ userId }: BattleEncounterCommand) {
    await this.db.transaction(async (tx) => {
      await this.pokemonService.lockOwner(tx, userId);

      const encounter = await this.getEncounter(tx, userId);

      if (encounter.trainer) {
        await this.battleTrainer(tx, userId, encounter.trainer, encounter.area);
      } else {
        await this.battleWildPokemon(tx, userId, encounter);
      }

      await tx.delete(encounters).where(eq(encounters.id, encounter.id));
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
        trainer: true,
      },
      with: { species: { columns: { id: true, name: true, types: true } } },
      where: { userId },
    });

    if (!encounter) throw new NoEncounterException();

    return encounter;
  }

  private async battleWildPokemon(
    tx: Transaction,
    userId: string,
    { id, area, species, level, gender, isShiny }: Encounter,
  ) {
    if (!species || level === null || gender === null) {
      throw new Error(`Encounter ${id} has no wild Pokémon.`);
    }

    await this.battleStartWildService.startWildBattle(
      tx,
      userId,
      { species, level, gender, isShiny },
      area,
    );
  }

  private async battleTrainer(
    tx: Transaction,
    userId: string,
    { name, payout, team }: EncounterTrainer,
    area: Area,
  ) {
    const opponents: Opponent[] = [];

    for (const { speciesId, ...member } of team) {
      opponents.push({
        ...member,
        species: await this.getSpecies(tx, speciesId),
        boost: 0,
        moveIds: await this.pokemonService.listStartingMoveIds(tx, speciesId),
      });
    }

    await this.battleStartTrainerService.startTrainerBattle(tx, userId, {
      trainer: { id: null, name, payout },
      team: opponents,
      area,
    });
  }

  private async getSpecies(tx: Transaction, speciesId: string) {
    const [found] = await tx
      .select({ id: species.id, name: species.name, types: species.types })
      .from(species)
      .where(eq(species.id, speciesId));

    if (!found) throw new Error(`Species ${speciesId} does not exist.`);

    return found;
  }
}
