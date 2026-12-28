<template>
  <Card data-test="battle-log-card">
    <CardHeader>
      <CardTitle>Battle log</CardTitle>
    </CardHeader>
    <CardContent
      class="flex max-h-75 flex-col gap-1 overflow-y-auto md:max-h-117.5"
    >
      <Collapsible
        v-for="turn in log"
        :key="turn.turn"
        :open="isTurnOpen(turn.turn)"
        :data-test="`battle-log-card__turn-${turn.turn}-section`"
        @update:open="setTurnOpen(turn.turn, $event)"
      >
        <CollapsibleTrigger
          class="group/turn flex min-h-8 w-full items-center gap-1.5 border-t border-border text-left text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
          :data-test="`battle-log-card__turn-${turn.turn}-button`"
        >
          <IconChevronRight
            class="size-4 transition-transform duration-200 group-data-[state=open]/turn:rotate-90 motion-reduce:transition-none"
            aria-hidden="true"
          />
          {{ turnLabel(turn) }}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <ol class="flex flex-col gap-0.5 pb-1 pl-6">
            <li
              v-for="(entry, index) in turn.entries"
              :key="index"
              :class="[
                'text-[13px] leading-normal',
                lineKindClasses[entry.kind],
                {
                  'animate-in duration-300 fill-mode-both fade-in slide-in-from-bottom-1 motion-reduce:animate-none':
                    isNewLine(turn.turn, index),
                },
              ]"
              :style="{
                animationDelay: `${(index - (firstNewLine[turn.turn] ?? 0)) * LINE_DELAY_MILLISECONDS}ms`,
              }"
              :data-test="`battle-log-card__turn-${turn.turn}-line-${index + 1}`"
            >
              <template v-if="splitMove(entry)">
                {{ splitMove(entry)?.before
                }}<strong>{{ entry.moveName }}</strong
                >{{ splitMove(entry)?.after }}
              </template>
              <template v-else>{{ entry.text }}</template>
            </li>
          </ol>
        </CollapsibleContent>
      </Collapsible>
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { IconChevronRight } from '@tabler/icons-vue';
import { reactive, watch } from 'vue';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import type {
  BattleLogEntry,
  BattleLogKind,
  BattleLogTurn,
} from '../../types/battle';

const LINE_DELAY_MILLISECONDS = 500;

const lineKindClasses: Record<BattleLogKind, string> = {
  move: '',
  damage: 'text-xs text-muted-foreground',
  detail: 'text-xs text-muted-foreground',
  info: 'text-muted-foreground',
  event: '',
  result: 'font-semibold',
};

const props = defineProps<{
  log: BattleLogTurn[];
}>();

const chosenOpenStates = reactive<Record<number, boolean>>({});

const knownLineCounts: Record<number, number> = {};

const firstNewLine = reactive<Record<number, number>>({});

props.log.forEach((turn) => {
  knownLineCounts[turn.turn] = turn.entries.length;
});

watch(
  () => props.log,
  (log) => {
    log.forEach((turn) => {
      const known = knownLineCounts[turn.turn] ?? 0;

      if (turn.entries.length > known) {
        firstNewLine[turn.turn] = known;
        knownLineCounts[turn.turn] = turn.entries.length;
      }
    });
  },
);

function turnLabel(turn: BattleLogTurn): string {
  if (turn.isEnd) {
    return 'End';
  }

  return turn.turn === 0 ? 'Start' : `Turn ${turn.turn}`;
}

function isTurnOpen(turn: number): boolean {
  return chosenOpenStates[turn] ?? isOpenByDefault(turn);
}

function isOpenByDefault(turn: number): boolean {
  const [newest, previous] = props.log;

  if (turn === newest?.turn) {
    return true;
  }

  return newest?.isEnd === true && turn === previous?.turn;
}

function setTurnOpen(turn: number, isOpen: boolean): void {
  chosenOpenStates[turn] = isOpen;
  delete firstNewLine[turn];
}

function isNewLine(turn: number, index: number): boolean {
  return index >= (firstNewLine[turn] ?? Number.POSITIVE_INFINITY);
}

function splitMove(
  entry: BattleLogEntry,
): { before: string; after: string } | null {
  if (entry.kind !== 'move' || entry.moveName === null) {
    return null;
  }

  const position = entry.text.indexOf(entry.moveName);

  if (position === -1) {
    return null;
  }

  return {
    before: entry.text.slice(0, position),
    after: entry.text.slice(position + entry.moveName.length),
  };
}
</script>
