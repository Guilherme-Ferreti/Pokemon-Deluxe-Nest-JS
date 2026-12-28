import {
  Inject,
  Injectable,
  NotFoundException,
  type PipeTransform,
} from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import gameConfig from '../../../config/game.config.js';

@Injectable()
export class ActiveMoveSlotPipe implements PipeTransform<string, number> {
  constructor(
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  transform(value: string) {
    const slot = Number(value);
    const { maxActiveMoves } = this.game.pokemon;

    if (!Number.isInteger(slot) || slot < 1 || slot > maxActiveMoves) {
      throw new NotFoundException('This move slot does not exist.');
    }

    return slot;
  }
}
