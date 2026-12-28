<template>
  <Dialog v-model:open="isOpen">
    <DialogContent
      class="flex max-h-[85dvh] flex-col"
      data-test="party-swap-dialog"
    >
      <DialogHeader>
        <DialogTitle>Your party is full</DialogTitle>
        <DialogDescription>
          Choose a Pokémon to send to the Box. {{ pokemonName }} takes its
          place.
        </DialogDescription>
      </DialogHeader>
      <RadioGroup
        v-model="leavingPokemonId"
        class="-mx-1 min-h-0 flex-1 scrollbar-thin gap-2 overflow-y-auto px-1 py-1"
        aria-label="Party Pokémon"
        data-test="party-swap-dialog__party-list"
        :disabled="loading"
      >
        <AppChoiceCard
          v-for="member in members"
          :key="member.id"
          :data-test="`party-swap-dialog__pokemon-${member.id}-radio`"
          :value="member.id"
        >
          <SpeciesPortrait
            class="size-10"
            :url="member.portrait"
            :name="member.name"
          />
          <span class="flex min-w-0 flex-col gap-0.5">
            <span class="text-sm font-medium">{{ member.name }}</span>
            <PartyMemberLevel :member="member" />
          </span>
        </AppChoiceCard>
      </RadioGroup>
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
          type="button"
          data-test="party-swap-dialog__swap-button"
          :disabled="!leavingPokemon"
          :loading="loading"
          @click="leavingPokemon && $emit('swap', leavingPokemon)"
        >
          {{ leavingPokemon ? `Swap with ${leavingPokemon.name}` : 'Swap' }}
        </AppButton>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import AppChoiceCard from '@/shared/components/form/AppChoiceCard.vue';
import SpeciesPortrait from '@/shared/components/game/SpeciesPortrait.vue';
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
import { RadioGroup } from '@/shared/components/ui/radio-group';
import type { PartyMember } from '../types/party';
import PartyMemberLevel from './PartyMemberLevel.vue';

const props = defineProps<{
  pokemonName: string;
  members: PartyMember[];
  loading: boolean;
}>();

defineEmits<{
  swap: [leavingPokemon: PartyMember];
}>();

const isOpen = defineModel<boolean>('open', { required: true });

const leavingPokemonId = ref<string>();

const leavingPokemon = computed(() =>
  props.members.find(({ id }) => id === leavingPokemonId.value),
);

watch(isOpen, (open) => {
  if (open) leavingPokemonId.value = undefined;
});
</script>
