import { IconPokeball } from '@tabler/icons-react';
import { Link } from 'react-router';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { Button } from '@/shared/components/ui/button';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { usePageTitle } from '@/shared/hooks/usePageTitle';
import { routes } from '@/shared/lib/routes';
import { usePokemonDetails } from '../../hooks/usePokemonDetails';
import { PokemonHero } from './PokemonHero';
import { PokemonMovesCard } from './PokemonMovesCard';
import { ReloadPokemonContext } from '../../hooks/useReloadPokemon';

export function PokemonPage() {
  const pokemon = usePokemonDetails();

  const breadcrumbs = [
    { name: 'Box', to: routes.box() },
    { name: pokemon.isNotFound ? 'Not found' : (pokemon.data?.name ?? 'View') },
  ];

  usePageTitle(pokemon.data?.name);

  return (
    <ReloadPokemonContext value={pokemon.reload}>
      <AuthenticatedLayout breadcrumbs={breadcrumbs}>
        {pokemon.isNotFound ? (
          <AppEmptyState
            title="Pokémon not found"
            description="There's no such Pokémon in your Box."
            data-test="pokemon__not-found-state"
            icon={IconPokeball}
          >
            <Button
              asChild
              variant="outline"
            >
              <Link to={routes.box()}>Back to your Box</Link>
            </Button>
          </AppEmptyState>
        ) : pokemon.hasFailed ? (
          <AppErrorState
            title="We couldn't load this Pokémon"
            data-test="pokemon__error-state"
            icon={IconPokeball}
            onRetry={pokemon.reload}
          />
        ) : pokemon.data ? (
          <div className="flex flex-col gap-4">
            <PokemonHero pokemon={pokemon.data} />
            <PokemonMovesCard pokemon={pokemon.data} />
          </div>
        ) : (
          <AppSkeletonGroup
            className="flex flex-col gap-4"
            label="Loading the Pokémon"
          >
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-96 rounded-xl" />
          </AppSkeletonGroup>
        )}
      </AuthenticatedLayout>
    </ReloadPokemonContext>
  );
}
