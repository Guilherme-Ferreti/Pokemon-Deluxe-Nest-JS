import { AppNavLink } from '@/shared/components/layout/AppNavLink';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/components/ui/breadcrumb';

type AppBreadcrumbsProps = {
  breadcrumbs: { name: string; to?: string }[];
};

export function AppBreadcrumbs({ breadcrumbs }: AppBreadcrumbsProps) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((item, index) => (
          <BreadcrumbItem key={item.name}>
            {item.to ? (
              <BreadcrumbLink asChild>
                <AppNavLink
                  title={item.name}
                  to={item.to}
                />
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{item.name}</BreadcrumbPage>
            )}
            {index < breadcrumbs.length - 1 && <BreadcrumbSeparator />}
          </BreadcrumbItem>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
