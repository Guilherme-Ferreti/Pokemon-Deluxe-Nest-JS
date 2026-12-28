import { Inject, Injectable } from '@nestjs/common';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import type { CatchSource } from '../../../common/types/catch-source.enum.js';
import gameConfig from '../../../config/game.config.js';
import { captureFeedEntries } from '../../../database/schemas/capture-feed-entries.schema.js';
import type { Database } from '../../../database/types.js';
import type { Capture } from '../../pokemon/events/capture.js';
import { isNotableCapture } from '../mechanics/notable-capture.js';

@Injectable()
export class CapturesRecordService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
  ) {}

  /** Only what is worth showing to other players is recorded. */
  async recordCapture(userId: string, capture: Capture, source: CatchSource) {
    if (!isNotableCapture(capture, this.game.social.notableLevel)) return;

    const { speciesId, level, isShiny } = capture;

    await this.db
      .insert(captureFeedEntries)
      .values({ userId, speciesId, level, isShiny, source });
  }
}
