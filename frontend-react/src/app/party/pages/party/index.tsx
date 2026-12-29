import { AppSection } from '@/shared/components/content/AppSection';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { PartyList } from './PartyList';

const breadcrumbs = [{ name: 'Party', to: routes.party() }, { name: 'List' }];

export function PartyPage() {
  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Your Party"
        description="The first Pokémon leads every battle. Drag to change the order."
      />
      <AppSection>
        <PartyList />
      </AppSection>
    </AuthenticatedLayout>
  );
}
