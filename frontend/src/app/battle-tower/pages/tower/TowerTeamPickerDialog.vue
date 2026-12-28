<template>
  <Dialog v-model:open="isOpen">
    <DialogScrollContent
      class="sm:max-w-2xl"
      data-test="tower-team-picker-dialog"
    >
      <DialogHeader>
        <DialogTitle>Choose {{ teamSize }} Pokémon</DialogTitle>
        <DialogDescription
          class="tabular-nums"
          data-test="tower-team-picker-dialog__count-indicator"
        >
          {{ picked.length }} / {{ teamSize }} chosen, in sending-out order
        </DialogDescription>
      </DialogHeader>
      <Tabs
        default-value="party"
        class="gap-3"
      >
        <TabsList>
          <TabsTrigger
            value="party"
            data-test="tower-team-picker-dialog__party-button"
          >
            Party
          </TabsTrigger>
          <TabsTrigger
            value="box"
            data-test="tower-team-picker-dialog__box-button"
          >
            Box
          </TabsTrigger>
        </TabsList>
        <TabsContent value="party">
          <TowerPokemonPicker
            v-model="picked"
            from="party"
            :team-size="teamSize"
          />
        </TabsContent>
        <TabsContent value="box">
          <TowerPokemonPicker
            v-model="picked"
            from="box"
            :team-size="teamSize"
            :max-shown="boxPickerSize"
          />
        </TabsContent>
      </Tabs>
      <DialogFooter>
        <DialogClose as-child>
          <Button
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        </DialogClose>
        <Button
          type="button"
          data-test="tower-team-picker-dialog__use-team-button"
          :disabled="picked.length !== teamSize"
          @click="confirmTeam"
        >
          Use this team
        </Button>
      </DialogFooter>
    </DialogScrollContent>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { Button } from '@/shared/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogScrollContent,
  DialogTitle,
} from '@/shared/components/ui/dialog';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/components/ui/tabs';
import type { TowerPokemon } from '../../types/tower';
import TowerPokemonPicker from './TowerPokemonPicker.vue';

defineProps<{
  teamSize: number;
  boxPickerSize: number;
}>();

const isOpen = defineModel<boolean>('open', { required: true });

const team = defineModel<TowerPokemon[]>('team', { required: true });

const picked = ref<TowerPokemon[]>([]);

function confirmTeam() {
  team.value = picked.value;
  isOpen.value = false;
}

watch(isOpen, (open) => {
  if (open) picked.value = [...team.value];
});
</script>
