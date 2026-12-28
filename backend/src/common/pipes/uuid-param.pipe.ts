import { HttpStatus, ParseUUIDPipe } from '@nestjs/common';

export const uuidParamPipe = new ParseUUIDPipe({
  errorHttpStatusCode: HttpStatus.NOT_FOUND,
});
