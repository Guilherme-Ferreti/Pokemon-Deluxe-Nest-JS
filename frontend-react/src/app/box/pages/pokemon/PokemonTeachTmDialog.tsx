import { IconDisc, IconSearch } from '@tabler/icons-react';
import { useState } from 'react';
import { AppEmptyState } from '@/shared/components/content/AppEmptyState';
import { AppButton } from '@/shared/components/form/AppButton';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { AppFilterChipGroup } from '@/shared/components/list/AppFilterChipGroup';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '@/shared/components/ui/input-group';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import type { PokemonType } from '@/shared/lib/labels';
import { toPresentTypeOptions } from '@/shared/lib/type-options';
import { useTeachTm } from '../../hooks/useTeachTm';
import { TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { OwnedTm, PokemonDetails } from '../../types/pokemon-details';
import { PokemonBlockedButton } from './PokemonBlockedButton';

type PokemonTeachTmDialogProps = {
  pokemon: PokemonDetails;
};

function describeTm({ isKnown, isLevelTooLow, power, quantity }: OwnedTm) {
  if (isKnown) return 'Already known';
  if (isLevelTooLow) return 'Needs level 100';

  return `${power === null ? 'Status' : `Power ${power}`} · you own ${quantity}`;
}

export function PokemonTeachTmDialog({ pokemon }: PokemonTeachTmDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [search, setSearch] = useState('');

  const [selectedType, setSelectedType] = useState<PokemonType | null>(null);

  const [selectedTmId, setSelectedTmId] = useState<string>();

  const selectedTm = pokemon.tms.find(({ id }) => id === selectedTmId);

  const typeOptions = toPresentTypeOptions(pokemon.tms.map(({ type }) => type));

  function getVisibleTms() {
    const searchTerm = search.trim().toLowerCase();

    return pokemon.tms.filter(
      ({ tmName, type }) =>
        tmName.toLowerCase().includes(searchTerm) &&
        (selectedType === null || type === selectedType),
    );
  }

  const visibleTms = getVisibleTms();

  const teach = useTeachTm(pokemon, {
    onSuccess: () => setIsOpen(false),
  });

  function resetDialog() {
    setSearch('');
    setSelectedType(null);
    setSelectedTmId(undefined);
  }

  return pokemon.isOnTradeHold ? (
    <PokemonBlockedButton
      data-test="pokemon-teach-tm-dialog__open-button"
      reason={TRADE_HOLD_REASON}
    >
      Teach TM
    </PokemonBlockedButton>
  ) : (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);

        if (open) resetDialog();
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="outline"
          data-test="pokemon-teach-tm-dialog__open-button"
        >
          Teach TM
        </Button>
      </DialogTrigger>
      <DialogScrollContent
        className="flex flex-col gap-4 max-sm:my-0 max-sm:min-h-dvh max-sm:max-w-none max-sm:rounded-none sm:max-w-3xl"
        data-test="pokemon-teach-tm-dialog"
      >
        <DialogHeader>
          <DialogTitle>Teach a TM</DialogTitle>
          <DialogDescription>
            The TM is used up. The move joins {pokemon.name}'s known moves.
          </DialogDescription>
        </DialogHeader>
        {pokemon.tms.length === 0 ? (
          <AppEmptyState
            title="You don't own any TMs"
            description="Buy TMs in the shop or win them in battles."
            data-test="pokemon-teach-tm-dialog__no-tms-empty-state"
            icon={IconDisc}
          />
        ) : (
          <>
            <InputGroup className="bg-background shadow-xs">
              <InputGroupInput
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                type="search"
                placeholder="Search by name or number"
                autoComplete="off"
                aria-label="Search by name or number"
                data-test="pokemon-teach-tm-dialog__search-input"
              />
              <InputGroupAddon>
                <IconSearch />
              </InputGroupAddon>
            </InputGroup>
            <AppFilterChipGroup
              value={selectedType}
              onValueChange={setSelectedType}
              label="Filter by type"
              allLabel="All types"
              testIdPrefix="pokemon-teach-tm-dialog__type"
              options={typeOptions}
            />
            {visibleTms.length > 0 ? (
              <RadioGroup
                className="gap-2 sm:grid-cols-2"
                value={selectedTmId}
                onValueChange={setSelectedTmId}
                aria-label="TMs"
                data-test="pokemon-teach-tm-dialog__tm-list"
              >
                {visibleTms.map((tm) => (
                  <AppChoiceCard
                    key={tm.id}
                    data-test={`pokemon-teach-tm-dialog__tm-${tm.id}-radio`}
                    value={tm.id}
                    disabled={tm.isKnown || tm.isLevelTooLow}
                  >
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="text-sm font-medium">{tm.tmName}</span>
                      <span className="flex flex-wrap items-center gap-1.5">
                        <PokemonTypeBadges types={[tm.type]} />
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {describeTm(tm)}
                        </span>
                      </span>
                    </span>
                  </AppChoiceCard>
                ))}
              </RadioGroup>
            ) : (
              <AppEmptyState
                title="No TMs match your search"
                description="Try another name or number, or pick another type."
                data-test="pokemon-teach-tm-dialog__no-match-empty-state"
                icon={IconSearch}
              />
            )}
          </>
        )}
        <DialogFooter>
          <DialogClose asChild>
            <Button
              type="button"
              variant="outline"
            >
              Cancel
            </Button>
          </DialogClose>
          {selectedTm ? (
            <AppButton
              type="button"
              data-test="pokemon-teach-tm-dialog__teach-button"
              loading={teach.isRunning}
              onClick={() => teach.run(selectedTm)}
            >
              Teach {selectedTm.name}
            </AppButton>
          ) : null}
        </DialogFooter>
      </DialogScrollContent>
    </Dialog>
  );
}
