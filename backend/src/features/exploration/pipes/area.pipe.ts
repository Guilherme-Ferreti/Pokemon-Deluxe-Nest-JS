import { HttpStatus, ParseEnumPipe } from '@nestjs/common';
import { Area } from '../../../common/types/area.enum.js';

export const areaPipe = new ParseEnumPipe(Area, {
  errorHttpStatusCode: HttpStatus.NOT_FOUND,
});
