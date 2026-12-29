import { AppButton } from '@/shared/components/form/AppButton';
import { AppChoiceCard } from '@/shared/components/form/AppChoiceCard';
import { ItemSprite } from '@/shared/components/game/ItemSprite';
import { SpeciesSprite } from '@/shared/components/game/SpeciesSprite';
import { Button } from '@/shared/components/ui/button';
import { DialogClose, DialogFooter } from '@/shared/components/ui/dialog';
import {
  FieldError,
  FieldLegend,
  FieldSet,
} from '@/shared/components/ui/field';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { useCatchPokemonForm } from '../../hooks/useCatchPokemonForm';
import type { IncubatorWith, OwnedPokeball } from '../../types/nursery';

type CatchPokemonFormProps = {
  incubator: IncubatorWith<'ready-to-catch'>;
  pokeballs: OwnedPokeball[];
  onCaught: () => void;
};

export function CatchPokemonForm({
  incubator,
  pokeballs,
  onCaught,
}: CatchPokemonFormProps) {
  const form = useCatchPokemonForm(incubator.index, () => onCaught());

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        form.submit();
      }}
    >
      <SpeciesSprite
        className="mx-auto"
        url={incubator.pokemon.frontSprite}
        name={incubator.pokemon.name}
      />
      <FieldSet>
        <FieldLegend variant="label">Poké Ball</FieldLegend>
        {pokeballs.length === 0 && (
          <p
            className="text-sm text-muted-foreground"
            data-test="catch-pokemon-dialog__no-pokeballs"
          >
            You don't have any Poké Balls.
          </p>
        )}
        <RadioGroup
          className="max-h-80 grid-cols-2 gap-2 overflow-y-auto p-0.5"
          value={form.values.pokeballId}
          onValueChange={(value) => {
            form.setValue('pokeballId', value);
            form.clearError('pokeballId');
          }}
          aria-label="Poké Ball"
        >
          {pokeballs.map((pokeball) => (
            <AppChoiceCard
              key={pokeball.id}
              data-test={`catch-pokemon-dialog__pokeball-${pokeball.id}-radio`}
              value={pokeball.id}
              invalid={!!form.errors.pokeballId}
            >
              <ItemSprite
                name={pokeball.name}
                url={pokeball.sprite}
              />
              <span>{pokeball.name}</span>
              <span className="text-sm text-muted-foreground">
                x{pokeball.quantity}
              </span>
            </AppChoiceCard>
          ))}
        </RadioGroup>
        {form.errors.pokeballId ? (
          <FieldError>{form.errors.pokeballId}</FieldError>
        ) : null}
      </FieldSet>
      <DialogFooter>
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        </DialogClose>
        <AppButton
          type="submit"
          data-test="catch-pokemon-dialog__submit-button"
          loading={form.isSubmitting}
          disabled={pokeballs.length === 0}
        >
          Catch
        </AppButton>
      </DialogFooter>
    </form>
  );
}
