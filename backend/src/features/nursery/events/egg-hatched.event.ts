import type { Capture } from '../../pokemon/events/capture.js';

export class EggHatchedEvent {
  constructor(
    readonly userId: string,
    readonly capture: Capture,
  ) {}
}
