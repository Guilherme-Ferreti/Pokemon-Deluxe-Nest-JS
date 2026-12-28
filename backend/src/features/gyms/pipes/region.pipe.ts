import { HttpStatus, ParseEnumPipe } from '@nestjs/common';
import { Region } from '../../../common/types/region.enum.js';

export const regionPipe = new ParseEnumPipe(Region, {
  errorHttpStatusCode: HttpStatus.NOT_FOUND,
});
