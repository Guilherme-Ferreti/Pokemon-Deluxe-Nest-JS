<template>
  <AlertDialog v-model:open="isOpen">
    <AlertDialogTrigger as-child>
      <Button
        type="button"
        variant="outline"
        class="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        data-test="elite-four-quit-dialog__open-button"
        :disabled="disabled || !!run.running"
      >
        Quit the Elite Four
      </Button>
    </AlertDialogTrigger>
    <AlertDialogContent data-test="elite-four-quit-dialog">
      <AlertDialogHeader>
        <AlertDialogTitle>
          Quit the {{ regionLabels[region] }} Elite Four?
        </AlertDialogTitle>
        <AlertDialogDescription>
          Your run ends here. Next time you start again from
          {{ firstMemberName }}.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel :disabled="!!run.running">
          Keep going
        </AlertDialogCancel>
        <AppButton
          type="button"
          variant="destructive"
          data-test="elite-four-quit-dialog__quit-button"
          :loading="run.running === 'quit'"
          @click="quit"
        >
          Quit
        </AppButton>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { toast } from 'vue-sonner';
import AppButton from '@/shared/components/form/AppButton.vue';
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
import { regionLabels, type Region } from '@/shared/lib/labels';
import type { useEliteFourRun } from '../composables/useEliteFourRun';

const props = defineProps<{
  run: ReturnType<typeof useEliteFourRun>;
  region: Region;
  firstMemberName: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  quit: [];
}>();

const isOpen = ref(false);

async function quit() {
  const hasQuit = await props.run.quit();

  isOpen.value = false;

  if (!hasQuit) return;

  toast.success('Elite Four quit', {
    description: `Your ${regionLabels[props.region]} Elite Four run is over. Next time you start again from ${props.firstMemberName}.`,
  });
  emit('quit');
}
</script>
