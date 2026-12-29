import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { and, eq } from 'drizzle-orm';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import type { Database } from '../../../../database/types.js';

@Injectable()
export class BoxSetLockService {
  constructor(@InjectDrizzle() private readonly db: Database) {}

  async setLock(userId: string, pokemonId: string, isLocked: boolean) {
    const updated = await this.db
      .update(pokemon)
      .set({ isLocked })
      .where(and(eq(pokemon.id, pokemonId), eq(pokemon.userId, userId)))
      .returning({ id: pokemon.id });

    if (updated.length === 0) throw new NotFoundException('Pokémon not found.');
  }
}
