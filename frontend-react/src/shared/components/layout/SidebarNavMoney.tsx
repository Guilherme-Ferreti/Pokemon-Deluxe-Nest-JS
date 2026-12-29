import { useSession } from '@/app/auth/hooks/useSession';
import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/shared/components/ui/sidebar';
import { formatMoney } from '@/shared/lib/utils';

export function SidebarNavMoney() {
  const session = useSession();

  const money = session.user?.money ?? 0;

  return (
    <SidebarMenu data-test="sidebar-nav-money">
      <SidebarMenuItem>
        <SidebarMenuButton
          className="cursor-default hover:bg-transparent active:bg-transparent"
          asChild
          tooltip={`Your money: ${formatMoney(money)}`}
        >
          <div>
            <span
              className="hidden w-4 text-center font-medium group-data-[collapsible=icon]:inline"
              aria-hidden="true"
            >
              ₽
            </span>
            <span className="sr-only">Your money:</span>
            <MoneyAmount
              className="font-medium group-data-[collapsible=icon]:hidden"
              amount={money}
            />
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
