<template>
  <form
    class="flex flex-col gap-6"
    @submit.prevent="form.submit"
  >
    <SpeciesSprite
      class="mx-auto"
      :url="incubator.pokemon.frontSprite"
      :name="incubator.pokemon.name"
    />
    <FieldSet>
      <FieldLegend variant="label">Poké Ball</FieldLegend>
      <p
        v-if="pokeballs.length === 0"
        class="text-sm text-muted-foreground"
        data-test="catch-pokemon-dialog__no-pokeballs"
      >
        You don't have any Poké Balls.
      </p>
      <RadioGroup
        v-model="form.values.pokeballId"
        aria-label="Poké Ball"
        class="max-h-80 grid-cols-2 gap-2 overflow-y-auto p-0.5"
        @update:model-value="form.clearError('pokeballId')"
      >
        <AppChoiceCard
          v-for="pokeball in pokeballs"
          :key="pokeball.id"
          :data-test="`catch-pokemon-dialog__pokeball-${pokeball.id}-radio`"
          :value="pokeball.id"
          :invalid="!!form.errors.pokeballId"
        >
          <ItemSprite
            :name="pokeball.name"
            :url="pokeball.sprite"
          />
          <span>{{ pokeball.name }}</span>
          <span class="text-sm text-muted-foreground">
            x{{ pokeball.quantity }}
          </span>
        </AppChoiceCard>
      </RadioGroup>
      <FieldError v-if="form.errors.pokeballId">
        {{ form.errors.pokeballId }}
      </FieldError>
    </FieldSet>
    <DialogFooter>
      <DialogClose as-child>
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
        :loading="form.isSubmitting"
        :disabled="pokeballs.length === 0"
      >
        Catch
      </AppButton>
    </DialogFooter>
  </form>
</template>

<script setup lang="ts">
import AppButton from '@/shared/components/form/AppButton.vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import ItemSprite from '@/shared/components/game/ItemSprite.vue';
import SpeciesSprite from '@/shared/components/game/SpeciesSprite.vue';
import { Button } from '@/shared/components/ui/button';
import { DialogClose, DialogFooter } from '@/shared/components/ui/dialog';
import {
  FieldError,
  FieldLegend,
  FieldSet,
} from '@/shared/components/ui/field';
import { RadioGroup } from '@/shared/components/ui/radio-group';
import { useCatchPokemonForm } from '../../composables/useCatchPokemonForm';
import type { IncubatorWith, OwnedPokeball } from '../../types/nursery';

const props = defineProps<{
  incubator: IncubatorWith<'ready-to-catch'>;
  pokeballs: OwnedPokeball[];
}>();

const emit = defineEmits<{
  caught: [];
}>();

const form = useCatchPokemonForm(props.incubator.index, () => emit('caught'));
</script>
