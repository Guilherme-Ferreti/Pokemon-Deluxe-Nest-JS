import { useId } from 'react';
import { useSession } from '@/app/auth/hooks/useSession';
import { AppButton } from '@/shared/components/form/AppButton';
import { MoneyAmount } from '@/shared/components/game/MoneyAmount';
import { PokemonDisplayName } from '@/shared/components/game/PokemonDisplayName';
import { PokemonTypeBadges } from '@/shared/components/game/PokemonTypeBadges';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import { Textarea } from '@/shared/components/ui/textarea';
import { formatMoney } from '@/shared/lib/utils';
import { useCreateListingForm } from '../hooks/useCreateListingForm';
import type { PokemonToList, TradingRules } from '../types/trade';

type TradeListingDetailsDialogProps = {
  pokemon: PokemonToList;
  rules: TradingRules;
  hasBackStep?: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onBack?: () => void;
  onListed: () => void;
};

export function TradeListingDetailsDialog({
  pokemon,
  rules,
  hasBackStep,
  open,
  onOpenChange,
  onBack,
  onListed,
}: TradeListingDetailsDialogProps) {
  const formId = useId();

  const lookingForId = useId();

  const session = useSession();

  const form = useCreateListingForm(pokemon, {
    onListed: () => {
      onOpenChange(false);
      onListed();
    },
  });

  const canAffordFee = (session.user?.money ?? 0) >= rules.listingFee;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
    >
      <DialogContent
        className="sm:max-w-lg"
        data-test="trade-listing-details-dialog"
      >
        <DialogHeader>
          <DialogTitle>New listing · details</DialogTitle>
          <DialogDescription>
            {hasBackStep ? 'Step 2 of 2.' : 'Choose what you want for it.'}
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex flex-col gap-4"
          id={formId}
          onSubmit={(event) => {
            event.preventDefault();
            form.submit();
          }}
        >
          <div className="flex items-center gap-3 rounded-lg border p-3">
            <SpeciesPortrait
              className="size-12 shrink-0"
              url={pokemon.portrait}
              name={pokemon.name}
            />
            <div className="flex flex-col gap-1">
              <PokemonDisplayName
                className="font-semibold"
                data-test="trade-listing-details-dialog__name"
                name={pokemon.name}
                gender={pokemon.gender}
              />
              <div className="flex flex-wrap gap-1">
                <Badge
                  className="tabular-nums"
                  variant="secondary"
                >
                  Lv {pokemon.level}
                </Badge>
                <Badge
                  className="tabular-nums"
                  variant="secondary"
                >
                  +{pokemon.boost}
                </Badge>
                <PokemonTypeBadges types={pokemon.types} />
              </div>
            </div>
          </div>
          <Field data-invalid={!!form.errors.lookingFor}>
            <FieldLabel htmlFor={lookingForId}>
              Looking for{' '}
              <span className="font-normal text-muted-foreground">
                (optional)
              </span>
            </FieldLabel>
            <Textarea
              id={lookingForId}
              value={form.values.lookingFor}
              onChange={(event) =>
                form.setValue('lookingFor', event.target.value)
              }
              name="lookingFor"
              placeholder="Shiny Dragon types or boost stones"
              data-test="trade-listing-details-dialog__looking-for-input"
              maxLength={rules.lookingForMaxLength}
              aria-invalid={!!form.errors.lookingFor}
            />
            <span className="self-end text-xs text-muted-foreground tabular-nums">
              {form.values.lookingFor.length} / {rules.lookingForMaxLength}
            </span>
            {form.errors.lookingFor ? (
              <FieldError data-test="error-message">
                {form.errors.lookingFor}
              </FieldError>
            ) : null}
          </Field>
          <p className="text-sm">
            <MoneyAmount
              className="font-semibold"
              amount={rules.listingFee}
            />{' '}
            <span className="text-muted-foreground">
              listing fee, refunded if no one trades within {rules.listingDays}{' '}
              days. Kept if you cancel. The Pokémon leaves your party while it's
              listed.
            </span>
          </p>
          {!canAffordFee && (
            <p
              className="text-sm text-destructive"
              data-test="trade-listing-details-dialog__not-enough-money-message"
            >
              You need {formatMoney(rules.listingFee)} to list a Pokémon.
            </p>
          )}
        </form>
        <DialogFooter>
          {hasBackStep ? (
            <Button
              type="button"
              variant="outline"
              data-test="trade-listing-details-dialog__back-button"
              onClick={() => onBack?.()}
            >
              Back
            </Button>
          ) : (
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
              >
                Cancel
              </Button>
            </DialogClose>
          )}
          <AppButton
            type="submit"
            data-test="trade-listing-details-dialog__list-button"
            form={formId}
            disabled={!canAffordFee}
            loading={form.isSubmitting}
          >
            List for {formatMoney(rules.listingFee)}
          </AppButton>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
