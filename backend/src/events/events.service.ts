import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class EventsService {
  constructor(private readonly emitter: EventEmitter2) {}

  async emit(...events: object[]) {
    for (const event of events) {
      await this.emitter.emitAsync(event.constructor.name, event);
    }
  }
}
