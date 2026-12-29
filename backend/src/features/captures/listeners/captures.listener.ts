import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CatchSource } from '../../../common/types/catch-source.enum.js';
import { EggHatchedEvent } from '../../nursery/events/egg-hatched.event.js';
import { PokemonCaughtEvent } from '../../pokemon/events/pokemon-caught.event.js';
import { RecordCaptureService } from '../services/record-capture.service.js';

@Injectable()
export class CapturesListener {
  constructor(private readonly recordCaptureService: RecordCaptureService) {}

  @OnEvent(PokemonCaughtEvent.name)
  async onPokemonCaught({ userId, wildCatch }: PokemonCaughtEvent) {
    await this.recordCaptureService.recordCapture(
      userId,
      wildCatch,
      CatchSource.Wild,
    );
  }

  @OnEvent(EggHatchedEvent.name)
  async onEggHatched({ userId, capture }: EggHatchedEvent) {
    await this.recordCaptureService.recordCapture(
      userId,
      capture,
      CatchSource.Egg,
    );
  }
}
