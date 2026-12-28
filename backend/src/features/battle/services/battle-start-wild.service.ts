import { Injectable } from '@nestjs/common';
import type { Area } from '../../../common/types/area.enum.js';
import { BattleLogKind } from '../../../common/types/battle-log-kind.enum.js';
import { BattleType } from '../../../common/types/battle-type.enum.js';
import type { Transaction } from '../../../database/types.js';
import { displayName } from '../../pokemon/mechanics/appearance.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { BattleStartService, type Opponent } from './battle-start.service.js';

export type WildPokemon = Omit<Opponent, 'boost' | 'moveIds'>;

@Injectable()
export class BattleStartWildService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly battleStartService: BattleStartService,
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

    await this.battleStartService.startBattle(tx, userId, {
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
