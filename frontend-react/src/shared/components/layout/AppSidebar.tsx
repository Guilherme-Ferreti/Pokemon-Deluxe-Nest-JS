import { SidebarHeaderLogo } from '@/shared/components/layout/SidebarHeaderLogo';
import { SidebarNavMain } from '@/shared/components/layout/SidebarNavMain';
import { SidebarNavMoney } from '@/shared/components/layout/SidebarNavMoney';
import { SidebarNavUser } from '@/shared/components/layout/SidebarNavUser';
import { Separator } from '@/shared/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarTrigger,
} from '@/shared/components/ui/sidebar';

export function AppSidebar() {
  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarHeader className="relative">
          <SidebarHeaderLogo />
        </SidebarHeader>
        <Separator orientation="horizontal" />
        <SidebarContent>
          <SidebarNavMain />
        </SidebarContent>
        <SidebarFooter>
          <SidebarNavMoney />
          <SidebarNavUser />
        </SidebarFooter>
      </Sidebar>
      <div className="sticky top-0 flex h-12 items-center px-2 peer-data-[state=collapsed]:rotate-180">
        <SidebarTrigger />
      </div>
    </>
  );
}
