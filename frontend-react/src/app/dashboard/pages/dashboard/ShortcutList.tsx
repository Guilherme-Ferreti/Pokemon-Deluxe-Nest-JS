import {
  IconArchive,
  IconArrowsExchange,
  IconBuildingStore,
  IconPokeball,
  IconTargetArrow,
  IconTrees,
} from '@tabler/icons-react';
import { Link } from 'react-router';
import { Button } from '@/shared/components/ui/button';
import { routes } from '@/shared/lib/routes';

const shortcuts = [
  { title: 'Explore', to: routes.explore(), icon: IconTrees },
  { title: 'Party', to: routes.party(), icon: IconPokeball },
  { title: 'Box', to: routes.box(), icon: IconArchive },
  { title: 'Shop', to: routes.shop(), icon: IconBuildingStore },
  { title: 'Missions', to: routes.missions(), icon: IconTargetArrow },
  { title: 'Trading', to: routes.trading(), icon: IconArrowsExchange },
];

export function ShortcutList() {
  return (
    <section
      className="flex flex-col gap-2"
      data-test="shortcut-list"
    >
      <h2 className="text-base font-semibold">Shortcuts</h2>
      <ul className="flex flex-wrap gap-2">
        {shortcuts.map((shortcut) => (
          <li key={shortcut.title}>
            <Button
              variant="outline"
              asChild
            >
              <Link to={shortcut.to}>
                <shortcut.icon /> {shortcut.title}
              </Link>
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
