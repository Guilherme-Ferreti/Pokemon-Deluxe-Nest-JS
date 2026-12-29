import { NotFoundException } from '@nestjs/common';
import { QueryHandler, type IQueryHandler } from '@nestjs/cqrs';
import { InjectDrizzle } from '@nestjs/drizzle';
import { hours } from '@nestjs/throttler';
import { and, count, eq, sql } from 'drizzle-orm';
import { CacheService } from '../../../../cache/cache.service.js';
import { pokemon } from '../../../../database/schemas/pokemon.schema.js';
import { species } from '../../../../database/schemas/species.schema.js';
import type { Database } from '../../../../database/types.js';
import { wildCatchRatePercentage } from '../../../pokemon/mechanics/catch-rate.js';
import { genderRatio } from '../../../pokemon/mechanics/gender.js';
import { damageTakenByType } from '../../../pokemon/mechanics/type-effectiveness.js';
import { GetSpeciesQuery } from './get-species.query.js';

@QueryHandler(GetSpeciesQuery)
export class GetSpeciesHandler implements IQueryHandler<GetSpeciesQuery> {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    private readonly cache: CacheService,
  ) {}

  async execute({ userId, slug }: GetSpeciesQuery) {
    const record = await this.findSpecies(slug);

    if (!record) {
      throw new NotFoundException('Species not found.');
    }

    const [previousSpecies, nextSpecies, global, currentUser] =
      await Promise.all([
        this.findPreviousSpecies(record.pokedexOrder),
        this.findNextSpecies(record.pokedexOrder),
        this.countCaughtGlobally(record.id),
        this.countCaught(record.id, userId),
      ]);

    return {
      ...record,
      catchRatePercentage: wildCatchRatePercentage(record),
      genderRatio: genderRatio(record.genderRate),
      damageTaken: damageTakenByType(record.types),
      previousSpecies: previousSpecies ?? null,
      nextSpecies: nextSpecies ?? null,
      catchStatistics: { global, currentUser },
    };
  }

  private findSpecies(slug: string) {
    return this.db.query.species.findFirst({
      columns: {
        id: true,
        slug: true,
        name: true,
        types: true,
        pokedexNumber: true,
        pokedexOrder: true,
        genus: true,
        textEntry: true,
        sprites: true,
        portraits: true,
        traits: true,
        generation: true,
        genderRate: true,
        catchRate: true,
        wildMinLevel: true,
      },
      where: { slug },
      with: {
        evolutions: {
          columns: { minLevel: true, gender: true },
          orderBy: (evolution) =>
            sql`(select ${species.pokedexOrder} from ${species} where ${species.id} = ${evolution.intoSpeciesId})`,
          with: {
            into: {
              columns: { name: true, slug: true, portraits: true },
            },
            evolutionItem: { columns: { name: true, sprite: true } },
          },
        },
        previousEvolutions: {
          columns: { minLevel: true, gender: true },
          orderBy: (evolution) =>
            sql`(select ${species.pokedexOrder} from ${species} where ${species.id} = ${evolution.fromSpeciesId})`,
          with: {
            from: {
              columns: { name: true, slug: true, portraits: true },
            },
            evolutionItem: { columns: { name: true, sprite: true } },
          },
        },
        baseMoves: {
          columns: {
            id: true,
            name: true,
            type: true,
            category: true,
            power: true,
            accuracy: true,
            ailment: true,
            ailmentChance: true,
            flinchChance: true,
            isZMove: true,
            isDynamaxMove: true,
          },
          orderBy: { name: 'asc' },
        },
      },
    });
  }

  private findPreviousSpecies(pokedexOrder: number) {
    return this.db.query.species.findFirst({
      columns: { slug: true, name: true, pokedexNumber: true, portraits: true },
      where: { pokedexOrder: { lt: pokedexOrder } },
      orderBy: { pokedexOrder: 'desc' },
    });
  }

  private findNextSpecies(pokedexOrder: number) {
    return this.db.query.species.findFirst({
      columns: { slug: true, name: true, pokedexNumber: true, portraits: true },
      where: { pokedexOrder: { gt: pokedexOrder } },
      orderBy: { pokedexOrder: 'asc' },
    });
  }

  private countCaughtGlobally(speciesId: string) {
    return this.cache.remember(
      `pokedex:catch-statistics:${speciesId}`,
      hours(24),
      () => this.countCaught(speciesId),
    );
  }

  private async countCaught(speciesId: string, userId?: string) {
    const rows = await this.db
      .select({ isShiny: pokemon.isShiny, total: count() })
      .from(pokemon)
      .where(
        and(
          eq(pokemon.speciesId, speciesId),
          userId ? eq(pokemon.userId, userId) : undefined,
        ),
      )
      .groupBy(pokemon.isShiny);

    return {
      regular: rows.find(({ isShiny }) => !isShiny)?.total ?? 0,
      shiny: rows.find(({ isShiny }) => isShiny)?.total ?? 0,
    };
  }
}
