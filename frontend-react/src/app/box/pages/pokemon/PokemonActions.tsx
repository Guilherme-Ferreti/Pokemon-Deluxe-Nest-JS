import type { PokemonDetails } from '../../types/pokemon-details';
import { PokemonBoostDialog } from './PokemonBoostDialog';
import { PokemonEvolveDialog } from './PokemonEvolveDialog';
import { PokemonLockDialog } from './PokemonLockDialog';
import { PokemonPartyButton } from './PokemonPartyButton';
import { PokemonReleaseDialog } from './PokemonReleaseDialog';
import { PokemonStatsDialog } from './PokemonStatsDialog';
import { PokemonTradeButton } from './PokemonTradeButton';

type PokemonActionsProps = {
  pokemon: PokemonDetails;
};

export function PokemonActions({ pokemon }: PokemonActionsProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-2"
      data-test="pokemon-actions"
    >
      <PokemonEvolveDialog pokemon={pokemon} />
      <PokemonBoostDialog pokemon={pokemon} />
      <PokemonStatsDialog pokemon={pokemon} />
      <PokemonTradeButton pokemon={pokemon} />
      <PokemonPartyButton pokemon={pokemon} />
      <PokemonLockDialog pokemon={pokemon} />
      <PokemonReleaseDialog
        className="@xl/hero:ml-auto"
        pokemon={pokemon}
      />
    </div>
  );
}
