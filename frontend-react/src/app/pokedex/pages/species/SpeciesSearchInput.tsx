import { IconSearch } from '@tabler/icons-react';
import { useId, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from '@/shared/components/ui/popover';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { routes } from '@/shared/lib/routes';
import { cn, formatPokedexNumber } from '@/shared/lib/utils';
import { useSpeciesAutocomplete } from '../../hooks/useSpeciesAutocomplete';
import type { SpeciesSummary } from '../../types/species';

type SpeciesSearchInputProps = {
  className?: string;
};

export function SpeciesSearchInput({ className }: SpeciesSearchInputProps) {
  const navigate = useNavigate();

  const autocomplete = useSpeciesAutocomplete();

  const [isOpen, setIsOpen] = useState(false);

  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const listId = useId();

  const isListOpen = isOpen && autocomplete.search.trim() !== '';

  const options = autocomplete.isSearching ? [] : autocomplete.options;

  const optionId = (index: number) => `${listId}-${index}`;

  function changeSearch(text: string) {
    autocomplete.setSearch(text);
    setHighlightedIndex(0);
    setIsOpen(true);
  }

  function openSpecies({ slug }: SpeciesSummary) {
    setIsOpen(false);
    autocomplete.setSearch('');

    void navigate(routes.pokedexSpecies(slug));
  }

  function highlight(index: number) {
    setHighlightedIndex(index);
    document
      .getElementById(optionId(index))
      ?.scrollIntoView({ block: 'nearest' });
  }

  function handleKeyDown(event: KeyboardEvent) {
    const lastIndex = options.length - 1;
    const highlighted = options[highlightedIndex];

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      if (isListOpen) highlight(Math.min(highlightedIndex + 1, lastIndex));

      setIsOpen(true);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlight(Math.max(highlightedIndex - 1, 0));
    } else if (event.key === 'Enter' && isListOpen && highlighted) {
      event.preventDefault();
      openSpecies(highlighted);
    } else if (event.key === 'Escape' || event.key === 'Tab') {
      setIsOpen(false);
    }
  }

  return (
    <Popover
      open={isListOpen}
      onOpenChange={setIsOpen}
    >
      <PopoverAnchor asChild>
        <InputGroup
          className={cn('w-full bg-background shadow-xs', className)}
          data-species-search
        >
          <InputGroupInput
            value={autocomplete.search}
            onChange={(event) => changeSearch(event.target.value)}
            onKeyDown={handleKeyDown}
            onClick={() => setIsOpen(true)}
            name="search"
            type="search"
            role="combobox"
            aria-label="Search a Pokémon"
            aria-autocomplete="list"
            aria-expanded={isListOpen}
            aria-controls={listId}
            aria-activedescendant={
              isListOpen && options.length > 0
                ? optionId(highlightedIndex)
                : undefined
            }
            placeholder="Search a Pokémon..."
            autoComplete="off"
            maxLength={50}
          />
          <InputGroupAddon>
            <IconSearch />
          </InputGroupAddon>
        </InputGroup>
      </PopoverAnchor>
      <PopoverContent
        className="max-h-(--radix-popover-content-available-height) w-(--radix-popover-trigger-width) overflow-hidden p-0"
        align="center"
        role="presentation"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          const target = event.target as HTMLElement;

          if (target.closest('[data-species-search]')) event.preventDefault();
        }}
      >
        {autocomplete.isSearching ? (
          <ul className="flex flex-col">
            {Array.from({ length: 5 }, (_, index) => (
              <li
                className="flex items-center gap-2 px-2 py-1.5"
                key={index}
              >
                <Skeleton className="size-8 shrink-0 rounded-sm" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-3 w-10" />
                  <Skeleton className="h-4 w-30" />
                </div>
              </li>
            ))}
          </ul>
        ) : options.length === 0 ? (
          <p
            className="py-6 text-center text-sm"
            data-test="species-search-input__empty-state"
          >
            No Pokémon found.
          </p>
        ) : (
          <div
            className="overflow-hidden p-1 text-foreground"
            id={listId}
            role="listbox"
            aria-label="Pokémon"
            data-test="species-search-input__autocomplete-options-list"
          >
            {options.map((option, index) => (
              <div
                className="relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
                key={option.slug}
                id={optionId(index)}
                role="option"
                aria-selected={index === highlightedIndex}
                data-highlighted={index === highlightedIndex ? '' : undefined}
                onPointerMove={() => setHighlightedIndex(index)}
                onClick={() => openSpecies(option)}
              >
                <SpeciesPortrait
                  url={option.portrait}
                  name={option.name}
                />
                <div className="flex flex-col justify-between">
                  <span className="text-[9px] font-black tracking-widest text-slate-400">
                    #{formatPokedexNumber(option.pokedexNumber)}
                  </span>
                  <span className="text-sm font-medium">{option.name}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
