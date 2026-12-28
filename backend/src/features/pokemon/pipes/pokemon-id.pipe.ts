import { HttpStatus, ParseUUIDPipe } from '@nestjs/common';

export const pokemonIdPipe = new ParseUUIDPipe({
  errorHttpStatusCode: HttpStatus.NOT_FOUND,
});
