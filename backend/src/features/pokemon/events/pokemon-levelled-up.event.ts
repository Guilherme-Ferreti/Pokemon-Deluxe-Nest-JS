export class PokemonLevelledUpEvent {
  constructor(
    readonly userId: string,
    readonly level: number,
  ) {}
}
