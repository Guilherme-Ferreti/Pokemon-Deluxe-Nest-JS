import { CACHE_MANAGER, type Cache } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';

@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  async remember<T>(
    key: string,
    ttl: number,
    query: () => Promise<T>,
  ): Promise<T> {
    const cached = await this.cache.get<T>(key);

    if (cached !== undefined) {
      return cached;
    }

    const value = await query();

    await this.cache.set(key, value, ttl);

    return value;
  }
}
