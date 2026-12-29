import { useState } from 'react';
import type { IncubatorWith, Nursery } from '../../types/nursery';
import { CatchPokemonDialog } from './CatchPokemonDialog';
import { IncubatorIdleCard } from './IncubatorIdleCard';
import { IncubatorIncubatingCard } from './IncubatorIncubatingCard';
import { IncubatorNotPurchasedCard } from './IncubatorNotPurchasedCard';
import { IncubatorReadyToCatchCard } from './IncubatorReadyToCatchCard';
import { IncubatorReadyToHatchCard } from './IncubatorReadyToHatchCard';

type IncubatorsGridProps = {
  nursery: Nursery;
  actingIncubator?: number;
  onPurchase: (index: number) => void;
  onPlaceEgg: (index: number) => void;
  onHatch: (index: number) => void;
  onCaught: () => void;
  onEggDue: () => void;
};

export function IncubatorsGrid({
  nursery,
  actingIncubator,
  onPurchase,
  onPlaceEgg,
  onHatch,
  onCaught,
  onEggDue,
}: IncubatorsGridProps) {
  const [isCatchDialogOpen, setIsCatchDialogOpen] = useState(false);

  const [incubatorToCatch, setIncubatorToCatch] =
    useState<IncubatorWith<'ready-to-catch'>>();

  function openCatchDialog(incubator: IncubatorWith<'ready-to-catch'>) {
    setIncubatorToCatch(incubator);
    setIsCatchDialogOpen(true);
  }

  return (
    <div>
      <ul
        className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4"
        data-test="incubators-grid"
      >
        {nursery.incubators.map((incubator) => (
          <li key={incubator.index}>
            {incubator.status === 'not-purchased' ? (
              <IncubatorNotPurchasedCard
                index={incubator.index}
                price={nursery.nextIncubatorPrice}
                loading={actingIncubator === incubator.index}
                disabled={actingIncubator !== undefined}
                onPurchase={() => onPurchase(incubator.index)}
              />
            ) : incubator.status === 'idle' ? (
              <IncubatorIdleCard
                index={incubator.index}
                loading={actingIncubator === incubator.index}
                disabled={actingIncubator !== undefined}
                onPlaceEgg={() => onPlaceEgg(incubator.index)}
              />
            ) : incubator.status === 'incubating' ? (
              <IncubatorIncubatingCard
                index={incubator.index}
                startedAt={incubator.startedAt}
                readyToHatchAt={incubator.readyToHatchAt}
                onEggDue={() => onEggDue()}
              />
            ) : incubator.status === 'ready-to-hatch' ? (
              <IncubatorReadyToHatchCard
                index={incubator.index}
                loading={actingIncubator === incubator.index}
                disabled={actingIncubator !== undefined}
                onHatch={() => onHatch(incubator.index)}
              />
            ) : (
              incubator.status === 'ready-to-catch' && (
                <IncubatorReadyToCatchCard
                  index={incubator.index}
                  pokemon={incubator.pokemon}
                  onCatchPokemon={() => openCatchDialog(incubator)}
                />
              )
            )}
          </li>
        ))}
      </ul>
      {incubatorToCatch ? (
        <CatchPokemonDialog
          open={isCatchDialogOpen}
          onOpenChange={setIsCatchDialogOpen}
          incubator={incubatorToCatch}
          pokeballs={nursery.pokeballs}
          onCaught={() => onCaught()}
        />
      ) : null}
    </div>
  );
}
