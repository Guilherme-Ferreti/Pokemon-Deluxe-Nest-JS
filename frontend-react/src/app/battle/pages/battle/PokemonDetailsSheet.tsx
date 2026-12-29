import { IconX } from '@tabler/icons-react';
import { useRef, type Touch, type TouchEvent } from 'react';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import type { BattlePokemon } from '../../types/battle';
import { PokemonDetails } from './PokemonDetails';

type PokemonDetailsSheetProps = {
  pokemon: BattlePokemon;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const SWIPE_DISTANCE_TO_CLOSE_IN_PX = 60;

export function PokemonDetailsSheet({
  pokemon,
  open,
  onOpenChange,
}: PokemonDetailsSheetProps) {
  const touchStart = useRef<Touch>(undefined);

  function closeOnSwipeDown({ changedTouches }: TouchEvent) {
    const [start, end] = [touchStart.current, changedTouches[0]];

    if (!start || !end) return;

    const distance = end.clientY - start.clientY;
    const sideways = Math.abs(end.clientX - start.clientX);

    if (distance >= SWIPE_DISTANCE_TO_CLOSE_IN_PX && distance > sideways) {
      onOpenChange(false);
    }
  }

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
    >
      <SheetContent
        className="max-h-[85vh] gap-3 overflow-y-auto rounded-t-2xl px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
        side="bottom"
        data-test="pokemon-details-sheet"
        showCloseButton={false}
      >
        <div
          className="flex touch-none flex-col gap-3"
          onTouchStart={({ touches }) => {
            touchStart.current = touches[0];
          }}
          onTouchEnd={closeOnSwipeDown}
        >
          <span
            className="h-1 w-10 shrink-0 self-center rounded-full bg-muted-foreground/40"
            aria-hidden="true"
          />
          <div className="flex items-center gap-3">
            <SpeciesPortrait
              className="size-14 shrink-0"
              url={pokemon.portrait}
              name={pokemon.name}
            />
            <SheetHeader className="min-w-0 flex-1 gap-0.5 p-0">
              <SheetTitle className="leading-snug wrap-anywhere">
                <PokemonDisplayName
                  name={pokemon.name}
                  gender={pokemon.gender}
                />
              </SheetTitle>
              <SheetDescription className="tabular-nums">
                Lv {pokemon.level} · HP {pokemon.currentHp} / {pokemon.maxHp}
              </SheetDescription>
            </SheetHeader>
            <SheetClose asChild>
              <Button
                className="size-10 shrink-0 text-muted-foreground"
                type="button"
                variant="ghost"
                size="icon"
                data-test="pokemon-details-sheet__close-button"
                aria-label="Close"
              >
                <IconX
                  className="size-5"
                  aria-hidden="true"
                />
              </Button>
            </SheetClose>
          </div>
        </div>
        <PokemonDetails
          pokemon={pokemon}
          isLarge
        />
      </SheetContent>
    </Sheet>
  );
}
