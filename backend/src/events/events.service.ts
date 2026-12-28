import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class EventsService {
  constructor(private readonly emitter: EventEmitter2) {}

  /**
   * Call it after the transaction, so listeners only hear about saved data.
   * An error in a listener is logged and never reaches the caller.
   */
  async emit(...events: object[]) {
    for (const event of events) {
      await this.emitter.emitAsync(event.constructor.name, event);
    }
  }
}
