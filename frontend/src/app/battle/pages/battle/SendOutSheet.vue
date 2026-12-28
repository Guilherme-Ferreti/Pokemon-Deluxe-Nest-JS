<template>
  <Sheet :open="open">
    <SheetContent
      side="bottom"
      class="@container max-h-[85vh] gap-2.5 overflow-y-auto rounded-t-2xl px-4 pt-2.5 pb-[max(1.25rem,env(safe-area-inset-bottom))]"
      data-test="send-out-sheet"
      :show-close-button="false"
      @escape-key-down.prevent
      @pointer-down-outside.prevent
      @interact-outside.prevent
    >
      <span
        class="h-1 w-10 shrink-0 self-center rounded-full bg-muted-foreground/40"
        aria-hidden="true"
      />
      <SheetHeader class="p-0">
        <SheetTitle>{{ faintedName }} fainted!</SheetTitle>
        <SheetDescription>
          Pick who to send out, then press Send out. This doesn't use a turn.
        </SheetDescription>
      </SheetHeader>
      <BattleTeamRadioGroup
        v-model="combatantIndex"
        :team="team"
        :disabled="!!actions.running"
      />
      <AppButton
        type="button"
        size="lg"
        class="self-end"
        data-test="send-out-sheet__send-out-button"
        :loading="!!actions.running"
        :disabled="combatantIndex === null"
        @click="sendOut"
      >
        Send out
      </AppButton>
    </SheetContent>
  </Sheet>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import AppButton from '@/shared/components/form/AppButton.vue';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/shared/components/ui/sheet';
import { useBattleActions } from '../../composables/useBattle';
import type { BattleTeamMember } from '../../types/battle';
import BattleTeamRadioGroup from './BattleTeamRadioGroup.vue';

defineProps<{
  open: boolean;
  team: BattleTeamMember[];
  faintedName: string;
}>();

const actions = useBattleActions();

const combatantIndex = ref<string | null>(null);

async function sendOut() {
  await actions.sendOutPokemon(Number(combatantIndex.value));

  combatantIndex.value = null;
}
</script>
