import { ConflictException } from '@nestjs/common';

export class PokemonOnTradeHoldException extends ConflictException {
  constructor(pokemonName: string) {
    super(
      `${pokemonName} is on trade hold. Cancel its listing or withdraw its offer first.`,
    );
  }
}
