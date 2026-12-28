import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CatchSource } from '../../../common/types/catch-source.enum.js';
import { EggHatchedEvent } from '../../nursery/events/egg-hatched.event.js';
import { PokemonCaughtEvent } from '../../pokemon/events/pokemon-caught.event.js';
import { CapturesRecordService } from '../services/captures-record.service.js';

@Injectable()
export class CapturesListener {
  constructor(private readonly capturesRecordService: CapturesRecordService) {}

  @OnEvent(PokemonCaughtEvent.name)
  async onPokemonCaught({ userId, wildCatch }: PokemonCaughtEvent) {
    await this.capturesRecordService.recordCapture(
      userId,
      wildCatch,
      CatchSource.Wild,
    );
  }

  @OnEvent(EggHatchedEvent.name)
  async onEggHatched({ userId, capture }: EggHatchedEvent) {
    await this.capturesRecordService.recordCapture(
      userId,
      capture,
      CatchSource.Egg,
    );
  }
}
