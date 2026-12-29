import { IconChevronRight } from '@tabler/icons-react';
import { clsx } from 'clsx';
import { useState } from 'react';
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

type BattleLogCardProps = {
  log: BattleLogTurn[];
  className?: string;
};

const LINE_DELAY_MILLISECONDS = 500;

const lineKindClasses: Record<BattleLogKind, string> = {
  move: '',
  damage: 'text-xs text-muted-foreground',
  detail: 'text-xs text-muted-foreground',
  info: 'text-muted-foreground',
  event: '',
  result: 'font-semibold',
};

const countEntries = (log: BattleLogTurn[], turn: number) =>
  log.find((other) => other.turn === turn)?.entries.length ?? 0;

function turnLabel(turn: BattleLogTurn): string {
  if (turn.isEnd) {
    return 'End';
  }

  return turn.turn === 0 ? 'Start' : `Turn ${turn.turn}`;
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

export function BattleLogCard({ log, className }: BattleLogCardProps) {
  const [chosenOpenStates, setChosenOpenStates] = useState<
    Record<number, boolean>
  >({});

  const [shownLog, setShownLog] = useState(log);

  /** By turn, where the lines that came last start. They appear one by one. */
  const [firstNewLine, setFirstNewLine] = useState<
    Record<number, number | undefined>
  >({});

  if (log !== shownLog) {
    const grownTurns = log.filter(
      ({ turn, entries }) => entries.length > countEntries(shownLog, turn),
    );

    setShownLog(log);
    setFirstNewLine({
      ...firstNewLine,
      ...Object.fromEntries(
        grownTurns.map(({ turn }) => [turn, countEntries(shownLog, turn)]),
      ),
    });
  }

  function setTurnOpen(turn: number, isOpen: boolean): void {
    setChosenOpenStates({ ...chosenOpenStates, [turn]: isOpen });
    setFirstNewLine({ ...firstNewLine, [turn]: undefined });
  }

  function isNewLine(turn: number, index: number): boolean {
    return index >= (firstNewLine[turn] ?? Number.POSITIVE_INFINITY);
  }

  function isTurnOpen(turn: number): boolean {
    return chosenOpenStates[turn] ?? isOpenByDefault(turn);
  }

  function isOpenByDefault(turn: number): boolean {
    const [newest, previous] = log;

    if (turn === newest?.turn) {
      return true;
    }

    return newest?.isEnd === true && turn === previous?.turn;
  }

  return (
    <Card
      className={className}
      data-test="battle-log-card"
    >
      <CardHeader>
        <CardTitle>Battle log</CardTitle>
      </CardHeader>
      <CardContent className="flex max-h-75 flex-col gap-1 overflow-y-auto md:max-h-117.5">
        {log.map((turn) => (
          <Collapsible
            key={turn.turn}
            open={isTurnOpen(turn.turn)}
            data-test={`battle-log-card__turn-${turn.turn}-section`}
            onOpenChange={(isOpen) => setTurnOpen(turn.turn, isOpen)}
          >
            <CollapsibleTrigger
              className="group/turn flex min-h-8 w-full items-center gap-1.5 border-t border-border text-left text-[11px] font-bold tracking-wider text-muted-foreground uppercase"
              data-test={`battle-log-card__turn-${turn.turn}-button`}
            >
              <IconChevronRight
                className="size-4 transition-transform duration-200 group-data-[state=open]/turn:rotate-90 motion-reduce:transition-none"
                aria-hidden="true"
              />{' '}
              {turnLabel(turn)}
            </CollapsibleTrigger>
            <CollapsibleContent>
              <ol className="flex flex-col gap-0.5 pb-1 pl-6">
                {turn.entries.map((entry, index) => (
                  <li
                    // `cn` would let the kinds' text size drop the line height.
                    className={clsx(
                      'text-[13px] leading-normal',
                      lineKindClasses[entry.kind],
                      {
                        'animate-in duration-300 fill-mode-both fade-in slide-in-from-bottom-1 motion-reduce:animate-none':
                          isNewLine(turn.turn, index),
                      },
                    )}
                    key={index}
                    style={{
                      animationDelay: `${(index - (firstNewLine[turn.turn] ?? 0)) * LINE_DELAY_MILLISECONDS}ms`,
                    }}
                    data-test={`battle-log-card__turn-${turn.turn}-line-${index + 1}`}
                  >
                    {splitMove(entry) ? (
                      <>
                        {splitMove(entry)?.before}
                        <strong>{entry.moveName}</strong>
                        {splitMove(entry)?.after}
                      </>
                    ) : (
                      <>{entry.text}</>
                    )}
                  </li>
                ))}
              </ol>
            </CollapsibleContent>
          </Collapsible>
        ))}
      </CardContent>
    </Card>
  );
}
