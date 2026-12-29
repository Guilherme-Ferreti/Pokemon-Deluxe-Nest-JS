import { useSidebar } from '@/shared/components/ui/sidebar';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/shared/components/ui/tooltip';

export function SidebarHeaderLogo() {
  const sidebar = useSidebar();

  return (
    <div className="flex h-12 items-center gap-2 px-2 group-data-[collapsible=icon]:justify-center">
      <Tooltip>
        <TooltipTrigger asChild>
          <img
            className="max-w-8 group-data-[collapsible=icon]:size-6"
            src="/assets/logo-icon.png"
            alt="Pokémon Deluxe"
          />
        </TooltipTrigger>
        <TooltipContent
          side="right"
          align="center"
          hidden={sidebar.state !== 'collapsed' || sidebar.isMobile}
        >
          Pokémon Deluxe
        </TooltipContent>
      </Tooltip>
      <p className="text-sm leading-tight font-semibold text-sidebar-foreground group-data-[collapsible=icon]:hidden">
        Pokémon Deluxe
      </p>
    </div>
  );
}
