export class PokemonBoostedEvent {
  constructor(
    readonly userId: string,
    readonly boost: number,
  ) {}
}
