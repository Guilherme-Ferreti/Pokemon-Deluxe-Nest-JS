<template>
  <Dialog v-model:open="isOpen">
    <DialogContent
      class="sm:max-w-lg"
      data-test="trade-listing-details-dialog"
    >
      <DialogHeader>
        <DialogTitle>New listing · details</DialogTitle>
        <DialogDescription>
          {{ hasBackStep ? 'Step 2 of 2.' : 'Choose what you want for it.' }}
        </DialogDescription>
      </DialogHeader>
      <form
        class="flex flex-col gap-4"
        :id="formId"
        @submit.prevent="form.submit"
      >
        <div class="flex items-center gap-3 rounded-lg border p-3">
          <SpeciesPortrait
            class="size-12 shrink-0"
            :url="pokemon.portrait"
            :name="pokemon.name"
          />
          <div class="flex flex-col gap-1">
            <PokemonDisplayName
              class="font-semibold"
              data-test="trade-listing-details-dialog__name"
              :name="pokemon.name"
              :gender="pokemon.gender"
            />
            <div class="flex flex-wrap gap-1">
              <Badge
                variant="secondary"
                class="tabular-nums"
              >
                Lv {{ pokemon.level }}
              </Badge>
              <Badge
                variant="secondary"
                class="tabular-nums"
              >
                +{{ pokemon.boost }}
              </Badge>
              <PokemonTypeBadges :types="pokemon.types" />
            </div>
          </div>
        </div>
        <Field :data-invalid="!!form.errors.lookingFor">
          <FieldLabel :for="lookingForId">
            Looking for
            <span class="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Textarea
            :id="lookingForId"
            v-model="form.values.lookingFor"
            name="lookingFor"
            placeholder="Shiny Dragon types or boost stones"
            data-test="trade-listing-details-dialog__looking-for-input"
            :maxlength="rules.lookingForMaxLength"
            :aria-invalid="!!form.errors.lookingFor"
          />
          <span class="self-end text-xs text-muted-foreground tabular-nums">
            {{ form.values.lookingFor.length }} /
            {{ rules.lookingForMaxLength }}
          </span>
          <FieldError
            v-if="form.errors.lookingFor"
            data-test="error-message"
          >
            {{ form.errors.lookingFor }}
          </FieldError>
        </Field>
        <p class="text-sm">
          <MoneyAmount
            class="font-semibold"
            :amount="rules.listingFee"
          />
          <span class="text-muted-foreground">
            listing fee, refunded if no one trades within
            {{ rules.listingDays }} days. Kept if you cancel. The Pokémon leaves
            your party while it's listed.
          </span>
        </p>
        <p
          v-if="!canAffordFee"
          class="text-sm text-destructive"
          data-test="trade-listing-details-dialog__not-enough-money-message"
        >
          You need {{ formatMoney(rules.listingFee) }} to list a Pokémon.
        </p>
      </form>
      <DialogFooter>
        <Button
          v-if="hasBackStep"
          type="button"
          variant="outline"
          data-test="trade-listing-details-dialog__back-button"
          @click="$emit('back')"
        >
          Back
        </Button>
        <DialogClose
          v-else
          as-child
        >
          <Button
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        </DialogClose>
        <AppButton
          type="submit"
          data-test="trade-listing-details-dialog__list-button"
          :form="formId"
          :disabled="!canAffordFee"
          :loading="form.isSubmitting"
        >
          List for {{ formatMoney(rules.listingFee) }}
        </AppButton>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, useId } from 'vue';
import { useSession } from '@/app/auth/composables/useSession';
import AppButton from '@/shared/components/form/AppButton.vue';
import MoneyAmount from '@/shared/components/game/MoneyAmount.vue';
import PokemonDisplayName from '@/shared/components/game/PokemonDisplayName.vue';
import PokemonTypeBadges from '@/shared/components/game/PokemonTypeBadges.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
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
import { useCreateListingForm } from '../composables/useCreateListingForm';
import type { PokemonToList, TradingRules } from '../types/trade';

const props = defineProps<{
  pokemon: PokemonToList;
  rules: TradingRules;
  hasBackStep?: boolean;
}>();

const emit = defineEmits<{
  back: [];
  listed: [];
}>();

const isOpen = defineModel<boolean>('open', { required: true });

const formId = useId();
const lookingForId = useId();

const session = useSession();

const form = useCreateListingForm(() => props.pokemon, {
  onListed: () => {
    isOpen.value = false;
    emit('listed');
  },
});

const canAffordFee = computed(
  () => (session.user?.money ?? 0) >= props.rules.listingFee,
);
</script>
