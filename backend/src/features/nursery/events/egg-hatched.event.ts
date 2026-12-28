/** The hatched Pokémon was caught, which completes the egg. */
export class EggHatchedEvent {
  constructor(readonly userId: string) {}
}
