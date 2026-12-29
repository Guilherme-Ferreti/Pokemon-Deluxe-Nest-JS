import { NotFoundException } from '@nestjs/common';
import { CommandHandler, type ICommandHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import type { Database } from '../../../../database/types.js';
import { SetLockCommand } from './set-lock.command.js';

@CommandHandler(SetLockCommand)
export class SetLockHandler implements ICommandHandler<SetLockCommand> {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async execute({ userId, pokemonId, isLocked }: SetLockCommand) {
    const updated = await this.db
      .update(pokemon)
      .set({ isLocked })
      .where(and(eq(pokemon.id, pokemonId), eq(pokemon.userId, userId)))
      .returning({ id: pokemon.id });

    if (updated.length === 0) throw new NotFoundException('Pokémon not found.');
  }
}
