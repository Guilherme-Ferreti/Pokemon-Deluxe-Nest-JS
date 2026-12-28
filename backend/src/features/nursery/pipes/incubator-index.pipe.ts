import {
  Inject,
  Injectable,
  NotFoundException,
  type PipeTransform,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import gameConfig from '../../../config/game.config.js';

@Injectable()
export class IncubatorIndexPipe implements PipeTransform<string, number> {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  transform(value: string) {
    const index = Number(value);
    const { maxIncubators } = this.game.user;

    if (!Number.isInteger(index) || index < 1 || index > maxIncubators) {
      throw new NotFoundException('This incubator does not exist.');
    }

    return index;
  }
}
