import { AppSection } from '@/shared/components/content/AppSection';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { PokemonGrid } from './PokemonGrid';
import { PokemonSearchForm } from './PokemonSearchForm';

const breadcrumbs = [{ name: 'Box', to: routes.box() }, { name: 'List' }];

export function BoxPage() {
  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Your Box"
        description="Manage your caught Pokémon."
      />
      <AppSection>
        <PokemonSearchForm />
        <PokemonGrid />
      </AppSection>
    </AuthenticatedLayout>
  );
}
