import { IconXMark } from '@tabler/icons-react';
import { AppErrorState } from '@/shared/components/content/AppErrorState';
import { AppSkeletonGroup } from '@/shared/components/content/AppSkeletonGroup';
import { AppPageHeader } from '@/shared/components/layout/AppPageHeader';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { AuthenticatedLayout } from '@/shared/layouts/AuthenticatedLayout';
import { routes } from '@/shared/lib/routes';
import { useShop } from '../../hooks/useShop';
import { ShopTabs } from './ShopTabs';

const breadcrumbs = [{ name: 'Shop', to: routes.shop() }, { name: 'List' }];

export function ShopPage() {
  const shop = useShop();

  return (
    <AuthenticatedLayout breadcrumbs={breadcrumbs}>
      <AppPageHeader
        title="Shop"
        description="Buy balls, evolution items and today's TMs."
      />
      {shop.data ? (
        <ShopTabs
          shop={shop.data}
          onRefresh={shop.reload}
        />
      ) : shop.hasFailed ? (
        <AppErrorState
          title="We couldn't load the Shop"
          data-test="shop__error-state"
          icon={IconXMark}
          onRetry={shop.reload}
        />
      ) : (
        <AppSkeletonGroup
          className="flex flex-col gap-4"
          label="Loading the Shop"
        >
          <Skeleton className="h-9 w-full max-w-xs" />
          <Skeleton className="h-160 rounded-xl" />
        </AppSkeletonGroup>
      )}
    </AuthenticatedLayout>
  );
}
