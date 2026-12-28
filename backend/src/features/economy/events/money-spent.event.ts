export class MoneySpentEvent {
  constructor(
    readonly userId: string,
    readonly amount: number,
  ) {}
}
