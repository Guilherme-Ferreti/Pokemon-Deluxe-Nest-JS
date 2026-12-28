export class TowerFloorClearedEvent {
  constructor(
    readonly userId: string,
    readonly floor: number,
  ) {}
}
