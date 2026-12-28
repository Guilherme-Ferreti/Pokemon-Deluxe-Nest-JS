<template>
  <PokemonBlockedButton
    v-if="blockedReason"
    data-test="pokemon-release-dialog__open-button"
    :class="props.class"
    :reason="blockedReason"
  >
    <span class="text-destructive">Release</span>
  </PokemonBlockedButton>
  <AlertDialog
    v-else
    v-model:open="isOpen"
    @update:open="(open) => open && (confirmedName = '')"
  >
    <AlertDialogTrigger as-child>
      <Button
        type="button"
        variant="outline"
        data-test="pokemon-release-dialog__open-button"
        :class="
          cn(
            'border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive dark:border-destructive/60',
            props.class,
          )
        "
      >
        Release
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent data-test="pokemon-release-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>Release {{ pokemon.name }}?</AlertDialogTitle>
        <AlertDialogDescription>
          It leaves for good and you get nothing back.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <Alert
        v-if="warning"
        variant="destructive"
        class="border-destructive/50 bg-destructive/10 dark:border-destructive/60 dark:bg-destructive/20"
        data-test="pokemon-release-dialog__warning-text"
      >
        <IconAlertTriangle />
        <AlertDescription>{{ warning }}</AlertDescription>
      </Alert>
      <Field>
        <FieldLabel :for="confirmNameInputId">
          <span
            >Type <strong>{{ pokemon.name }}</strong> to confirm</span
          >
        </FieldLabel>
        <Input
          :id="confirmNameInputId"
          v-model="confirmedName"
          type="text"
          autocomplete="off"
          data-test="pokemon-release-dialog__confirm-name-input"
        />
      </Field>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="releasing.isReleasing">
          Keep it
        </AlertDialogCancel>
        <AppButton
          type="button"
          variant="destructive"
          data-test="pokemon-release-dialog__release-button"
          :disabled="!isNameConfirmed"
          :loading="releasing.isReleasing"
          @click="releasing.release(pokemon)"
        >
          Release
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { IconAlertTriangle } from '@tabler/icons-vue';
import { computed, ref, useId, type HTMLAttributes } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import { Alert, AlertDescription } from '@/shared/components/ui/alert';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/shared/components/ui/alert-dialog';
import { Button } from '@/shared/components/ui/button';
import { Field, FieldLabel } from '@/shared/components/ui/field';
import { Input } from '@/shared/components/ui/input';
import { cn } from '@/shared/lib/utils';
import { useReleasePokemon } from '../../composables/useReleasePokemon';
import { TOWER_RUN_REASON, TRADE_HOLD_REASON } from '../../lib/blocked-reasons';
import type { PokemonDetails } from '../../types/pokemon-details';
import PokemonBlockedButton from './PokemonBlockedButton.vue';

const props = defineProps<{
  pokemon: PokemonDetails;
  class?: HTMLAttributes['class'];
}>();

const releasing = useReleasePokemon();

const isOpen = ref(false);
const confirmedName = ref('');
const confirmNameInputId = useId();

const isNameConfirmed = computed(
  () => confirmedName.value.trim() === props.pokemon.name,
);

const blockedReason = computed(() => {
  if (props.pokemon.isOnTradeHold) return TRADE_HOLD_REASON;
  if (props.pokemon.isInTowerRun) return TOWER_RUN_REASON;

  return props.pokemon.isLocked ? 'Unlock it first' : null;
});

const warning = computed(() => {
  const { isShiny, boost } = props.pokemon;

  const traits = [
    isShiny ? 'is shiny' : null,
    boost > 0 ? `has +${boost} boost` : null,
  ].filter((trait) => trait !== null);

  if (traits.length === 0) return null;

  const lostStones =
    boost > 0 ? ' The boost stones used on it are lost too.' : '';

  return `This Pokémon ${traits.join(' and ')}.${lostStones}`;
});
</script>
