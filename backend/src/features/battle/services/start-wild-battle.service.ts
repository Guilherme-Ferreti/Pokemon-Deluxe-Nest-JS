import { Injectable } from '@nestjs/common';
import type { Area } from '../../../common/types/area.enum.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import type { Transaction } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { StartBattleService, type Opponent } from './start-battle.service.js';

export type WildPokemon = Omit<Opponent, 'boost' | 'moveIds'>;

@Injectable()
export class StartWildBattleService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly startBattleService: StartBattleService,
  ) {}

  async startWildBattle(
    tx: Transaction,
    userId: string,
    wildPokemon: WildPokemon,
    area: Area,
  ) {
    const { species, isShiny } = wildPokemon;
    const moveIds = await this.pokemonService.listStartingMoveIds(
      tx,
      species.id,
    );

    await this.startBattleService.startBattle(tx, userId, {
      type: BattleType.Wild,
      opponents: [{ ...wildPokemon, boost: 0, moveIds }],
      log: [
        {
          kind: BattleLogKind.Info,
          text: `A wild ${displayName(species.name, isShiny)} appeared!`,
        },
      ],
      area,
      trainer: null,
    });
  }
}
