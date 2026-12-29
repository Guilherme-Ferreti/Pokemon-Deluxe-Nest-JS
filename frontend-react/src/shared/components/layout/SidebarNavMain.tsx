import {
  IconArchive,
  IconArrowsExchange,
  IconAward,
  IconBackpack,
  IconBook,
  IconBuildingCastle,
  IconBuildingStore,
  IconChevronRight,
  IconHome,
  IconNurse,
  IconPokeball,
  IconSword,
  IconSwords,
  IconTargetArrow,
  IconTrees,
  IconUserSearch,
  IconUsers,
  type Icon,
} from '@tabler/icons-react';
import { Fragment, useEffect } from 'react';
import { useLocation } from 'react-router';
import { useClaimableMissions } from '@/app/missions/hooks/useClaimableMissions';
import { AppNavLink } from '@/shared/components/layout/AppNavLink';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/shared/components/ui/sidebar';
import { routes } from '@/shared/lib/routes';
import { countOf } from '@/shared/lib/utils';

type NavLink = {
  title: string;
  icon: Icon;
  /** Missing while the page doesn't exist, which disables the link. */
  to?: string;
  notice?: string;
};

type NavItem = NavLink & { subItems?: NavLink[] };

export function SidebarNavMain() {
  const { pathname } = useLocation();

  const claimableMissions = useClaimableMissions();

  const { loadCount } = claimableMissions;

  const missionsNotice =
    claimableMissions.count > 0
      ? `${countOf(claimableMissions.count, 'reward')} to claim`
      : undefined;

  const items: NavItem[] = [
    {
      title: 'Dashboard',
      to: routes.dashboard(),
      icon: IconHome,
    },
    {
      title: 'Explore',
      to: routes.explore(),
      icon: IconTrees,
    },
    {
      title: 'Your Pokemon',
      icon: IconPokeball,
      subItems: [
        {
          title: 'Party',
          to: routes.party(),
          icon: IconPokeball,
        },
        {
          title: 'Box',
          to: routes.box(),
          icon: IconArchive,
        },
        {
          title: 'Nursery',
          to: routes.nursery(),
          icon: IconNurse,
        },
      ],
    },
    {
      title: 'Battle',
      icon: IconSwords,
      subItems: [
        {
          title: 'Trainers',
          to: routes.trainers(),
          icon: IconUsers,
        },
        {
          title: 'Gyms',
          to: routes.gyms(),
          icon: IconAward,
        },
        {
          title: 'Battle Tower',
          to: routes.battleTower(),
          icon: IconBuildingCastle,
        },
      ],
    },
    {
      title: 'Missions',
      to: routes.missions(),
      notice: missionsNotice,
      icon: IconTargetArrow,
    },
    {
      title: 'Shop',
      to: routes.shop(),
      icon: IconBuildingStore,
    },
    {
      title: 'Inventory',
      to: routes.inventory(),
      icon: IconBackpack,
    },
    {
      title: 'Trading',
      to: routes.trading(),
      icon: IconArrowsExchange,
    },
    {
      title: 'Players',
      to: routes.players(),
      icon: IconUserSearch,
    },
    {
      title: 'Pokédex',
      to: routes.pokedex(),
      icon: IconBook,
    },
    {
      title: 'Attackdex',
      to: routes.attackdex(),
      icon: IconSword,
    },
  ];

  const isCurrentPage = (to?: string) => to === pathname;

  useEffect(() => {
    void loadCount();
  }, [loadCount]);

  return (
    <SidebarGroup>
      <SidebarMenu>
        {items.map((item) => (
          <Fragment key={item.title}>
            {!item.subItems ? (
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  tooltip={item.title}
                  data-active={isCurrentPage(item.to)}
                >
                  <AppNavLink
                    title={item.title}
                    to={item.to}
                    icon={item.icon}
                    notice={item.notice}
                  />
                </SidebarMenuButton>
              </SidebarMenuItem>
            ) : (
              <Collapsible
                className="group/collapsible"
                asChild
                defaultOpen={item.subItems.some((subItem) =>
                  isCurrentPage(subItem.to),
                )}
              >
                <SidebarMenuItem>
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton tooltip={item.title}>
                      {item.icon ? <item.icon /> : null}
                      <span>{item.title}</span>
                      <IconChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                    </SidebarMenuButton>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.subItems.map((subItem) => (
                        <SidebarMenuSubItem key={subItem.title}>
                          <SidebarMenuSubButton
                            className="[&>svg]:text-current"
                            asChild
                            data-active={isCurrentPage(subItem.to)}
                          >
                            <AppNavLink
                              title={subItem.title}
                              to={subItem.to}
                              icon={subItem.icon}
                            />
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      ))}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </SidebarMenuItem>
              </Collapsible>
            )}
          </Fragment>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
