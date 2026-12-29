import { AppButton } from '@/shared/components/form/AppButton';
import { Button } from '@/shared/components/ui/button';
import { DialogClose, DialogFooter } from '@/shared/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import { TradeablePokemonPicker } from '../../components/TradeablePokemonPicker';
import { useMakeOfferForm } from '../../hooks/useMakeOfferForm';
import { describeItem, describePokemon } from '../../lib/offer';
import type { TradeListing, TradingRules } from '../../types/trade';
import { TradeOfferItemPicker } from './TradeOfferItemPicker';

type TradeOfferFormProps = {
  listing: TradeListing;
  rules: TradingRules;
};

export function TradeOfferForm({ listing, rules }: TradeOfferFormProps) {
  const form = useMakeOfferForm(listing, rules);

  const summary = [
    ...form.pokemon.map(describePokemon),
    ...form.items.map(describeItem),
  ].join(' · ');

  return (
    <>
      <Tabs
        className="gap-3"
        defaultValue="pokemon"
      >
        <TabsList>
          <TabsTrigger
            value="pokemon"
            data-test="trade-offer-form__pokemon-tab"
          >
            Pokémon
          </TabsTrigger>
          <TabsTrigger
            value="items"
            data-test="trade-offer-form__items-tab"
          >
            Items
          </TabsTrigger>
        </TabsList>
        <TabsContent
          className="data-[state=inactive]:hidden"
          value="pokemon"
          forceMount
        >
          <TradeablePokemonPicker
            selectedIds={form.pokemonIds}
            isLimitReached={form.isPokemonLimitReached}
            onSelect={form.togglePokemon}
          />
        </TabsContent>
        <TabsContent
          className="data-[state=inactive]:hidden"
          value="items"
          forceMount
        >
          <TradeOfferItemPicker form={form} />
        </TabsContent>
      </Tabs>
      <div
        className="flex flex-col gap-1 rounded-lg bg-muted p-3 text-sm"
        data-test="trade-offer-form__summary"
      >
        <strong>Your offer</strong>
        {form.isEmpty ? (
          <span className="text-muted-foreground">
            Pick at least one Pokémon or item.
          </span>
        ) : (
          <span>{summary}</span>
        )}
      </div>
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
          type="button"
          data-test="trade-offer-form__send-button"
          disabled={form.isEmpty}
          loading={form.isSubmitting}
          onClick={form.submit}
        >
          Send offer
        </AppButton>
      </DialogFooter>
    </>
  );
}
