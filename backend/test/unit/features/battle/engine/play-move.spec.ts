import { describe, expect, it } from 'vitest';
import { Ailment } from '../../../../../src/common/types/ailment.enum.js';
import { BattleStatus } from '../../../../../src/common/types/battle-status.enum.js';
import { BattleType } from '../../../../../src/common/types/battle-type.enum.js';
import { PokemonType } from '../../../../../src/common/types/pokemon-type.enum.js';
import { playMove } from '../../../../../src/features/battle/engine/play-turn.js';
import { Side } from '../../../../../src/features/battle/types/side.enum.js';
import {
  buildMove,
  buildTurn,
  eevee,
  growl,
  logOf,
  pidgey,
  pikachu,
  tackle,
} from '../support/builders.js';

const HIT = [true, false, 1];

describe('a turn', () => {
  it('lets both sides deal damage, the player first, and logs it', () => {
    const turn = buildTurn({
      player: { moveIds: ['Tackle', 'Thunder Shock'] },
      rolls: [tackle, true, ...HIT, ...HIT],
    });

    expect(playMove(turn, 2)).toBe(BattleStatus.Ongoing);

    turn.random.expectAllRollsUsed();
    expect(turn.state.turn).toBe(2);
    expect(turn.active(Side.Opponent).currentHp).toBe(218 - 93);
    expect(turn.active(Side.Player).currentHp).toBe(218 - 46);
    expect(turn.state.log).toEqual([
      {
        turn: 1,
        kind: 'move',
        text: 'Pikachu used Thunder Shock!',
        moveName: 'Thunder Shock',
      },
      {
        turn: 1,
        kind: 'detail',
        text: "It's super effective!",
        moveName: null,
      },
      {
        turn: 1,
        kind: 'damage',
        text: 'It dealt 93 HP damage.',
        moveName: null,
      },
      {
        turn: 1,
        kind: 'move',
        text: 'The wild Pidgey used Tackle!',
        moveName: 'Tackle',
      },
      {
        turn: 1,
        kind: 'damage',
        text: 'It dealt 46 HP damage.',
        moveName: null,
      },
    ]);
  });

  it('rolls the turn order, accuracy and critical hits with their chances', () => {
    const slam = buildMove({ name: 'Slam', accuracy: 75 });
    const turn = buildTurn({
      player: { level: 100 },
      opponent: { moveIds: ['Slam'] },
      moves: [slam],
      rolls: [slam, true, ...HIT, false],
    });

    playMove(turn, 1);

    expect(turn.random.chances).toEqual([
      expect.closeTo(66.67, 2),
      100,
      6.25,
      75,
    ]);
  });

  it('does not change the state it was given', () => {
    const turn = buildTurn({ rolls: [tackle, true, ...HIT, ...HIT] });

    playMove(turn, 1);

    expect(turn.battle.state.turn).toBe(1);
    expect(turn.battle.state.log).toEqual([]);
    expect(turn.battle.state.opponentSide.combatants[0].currentHp).toBe(218);
  });

  it('lets the opponent move first, and a fainted player does not act', () => {
    const turn = buildTurn({
      state: {
        turn: 3,
        playerSide: {
          combatants: [pikachu({ isShiny: true, maxHp: 273, currentHp: 30 })],
          activeIndex: 0,
        },
      },
      rolls: [tackle, false, ...HIT],
    });

    expect(playMove(turn, 1)).toBe(BattleStatus.Lost);

    turn.random.expectAllRollsUsed();
    expect(turn.state.turn).toBe(4);
    expect(turn.active(Side.Player).currentHp).toBe(0);
    expect(turn.active(Side.Opponent).currentHp).toBe(218);
    expect(logOf(turn)).toEqual([
      'move: The wild Pidgey used Tackle!',
      'damage: It dealt 30 HP damage.',
      'event: Shiny Pikachu fainted!',
      'result: You lost...',
    ]);
  });

  it('does not let a fainted opponent act', () => {
    const turn = buildTurn({
      player: { moveIds: ['Thunder Shock'] },
      opponent: { currentHp: 10 },
      rolls: [tackle, true, ...HIT],
    });

    expect(playMove(turn, 1)).toBe(BattleStatus.Won);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Player).currentHp).toBe(218);
    expect(logOf(turn)).toEqual([
      'move: Pikachu used Thunder Shock!',
      "detail: It's super effective!",
      'damage: It dealt 10 HP damage.',
      'event: The wild Pidgey fainted!',
      'result: You won!',
    ]);
  });

  it('logs a move that does not affect the defender', () => {
    const turn = buildTurn({
      player: {
        speciesId: 'Gastly',
        types: [PokemonType.Ghost, PokemonType.Poison],
        moveIds: ['Lick'],
      },
      moves: [buildMove({ name: 'Lick', type: PokemonType.Ghost, power: 30 })],
      rolls: [tackle, true, ...HIT, ...HIT],
    });

    playMove(turn, 1);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Player).currentHp).toBe(218);
    expect(turn.active(Side.Opponent).currentHp).toBe(218);
    expect(logOf(turn)).toEqual([
      'move: Gastly used Lick!',
      "detail: It doesn't affect the wild Pidgey...",
      'move: The wild Pidgey used Tackle!',
      "detail: It doesn't affect Gastly...",
    ]);
  });

  it.each([
    ['won', BattleStatus.Won, false],
    ['lost', BattleStatus.Lost, false],
    ['forfeited', BattleStatus.Forfeited, false],
    ['caught', BattleStatus.Caught, false],
    ['awaiting a send-out', BattleStatus.Ongoing, true],
  ])('refuses a turn when %s', (_, status, isAwaitingSendOut) => {
    const turn = buildTurn({ status, state: { isAwaitingSendOut } });

    expect(() => playMove(turn, 1)).toThrow(
      "You can't take a turn in this battle right now.",
    );
  });

  it.each([-1, 0, 2])('refuses move slot %i, which is empty', (moveSlot) => {
    expect(() => playMove(buildTurn({}), moveSlot)).toThrow(
      'Your Pokémon has no move in this slot.',
    );
  });
});

describe('move results', () => {
  it.each([
    ['a miss', [false], 0, ['detail: It missed...']],
    ['a normal hit', HIT, 31, ['damage: It dealt 31 HP damage.']],
    [
      'a critical hit',
      [true, true, 1],
      46,
      ['detail: A critical hit!', 'damage: It dealt 46 HP damage.'],
    ],
    [
      'the lowest random factor',
      [true, false, 0.85],
      26,
      ['damage: It dealt 26 HP damage.'],
    ],
  ])('applies %s', (_, playerRolls, damage, playerLog) => {
    const turn = buildTurn({
      opponent: { moveIds: ['Growl'] },
      rolls: [growl, true, ...playerRolls, true],
    });

    playMove(turn, 1);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Opponent).currentHp).toBe(218 - damage);
    expect(logOf(turn)).toEqual([
      'move: Pikachu used Tackle!',
      ...playerLog,
      'move: The wild Pidgey used Growl!',
    ]);
  });

  it.each([
    [
      'three hits, one critical',
      218,
      [true, 3, false, 1, true, 1, false, 1, true],
      218 - 11 - 17 - 11,
      [
        'detail: A critical hit!',
        'detail: It hit 3 times!',
        'damage: It dealt 39 HP damage.',
        'move: The wild Pidgey used Growl!',
      ],
    ],
    [
      'fainting after the first hit',
      5,
      [true, 3, false, 1, false, 1, false, 1],
      0,
      [
        'detail: It hit once!',
        'damage: It dealt 5 HP damage.',
        'event: The wild Pidgey fainted!',
        'result: You won!',
      ],
    ],
  ])('deals each hit of a move: %s', (_, currentHp, rolls, hpLeft, log) => {
    const turn = buildTurn({
      player: { moveIds: ['Fury Attack'] },
      opponent: { moveIds: ['Growl'], currentHp },
      moves: [
        buildMove({ name: 'Fury Attack', power: 15, minHits: 2, maxHits: 5 }),
      ],
      rolls: [growl, true, ...rolls],
    });

    playMove(turn, 1);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Opponent).currentHp).toBe(hpLeft);
    expect(logOf(turn)).toEqual(['move: Pikachu used Fury Attack!', ...log]);
  });

  it.each([
    [
      'the attacker moved first',
      true,
      [...HIT, true],
      0,
      [
        'move: Pikachu used Headbutt!',
        'damage: It dealt 54 HP damage.',
        "event: The wild Pidgey flinched and couldn't move!",
      ],
    ],
    [
      'the attacker moved second',
      false,
      [...HIT, ...HIT, true],
      46,
      [
        'move: The wild Pidgey used Tackle!',
        'damage: It dealt 46 HP damage.',
        'move: Pikachu used Headbutt!',
        'damage: It dealt 54 HP damage.',
      ],
    ],
  ])('handles a flinch when %s', (_, isPlayerFirst, rolls, hpLost, log) => {
    const turn = buildTurn({
      player: { moveIds: ['Headbutt'] },
      moves: [buildMove({ name: 'Headbutt', power: 70, flinchChance: 30 })],
      rolls: [tackle, isPlayerFirst, ...rolls],
    });

    playMove(turn, 1);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Player).currentHp).toBe(218 - hpLost);
    expect(logOf(turn)).toEqual(log);
  });
});

describe('once-per-battle moves', () => {
  const zMove = buildMove({ name: 'Breakneck Blitz', power: 1, isZMove: true });
  const maxFlare = buildMove({
    name: 'Max Flare',
    type: PokemonType.Fire,
    power: 1,
    isDynamaxMove: true,
  });

  it.each([
    ['a Z-Move', zMove, 'Pikachu'],
    ['a Dynamax move of a G-Max Pokémon', maxFlare, 'Charizard'],
  ])('marks %s as used', (_, move, speciesId) => {
    const turn = buildTurn({
      player: { speciesId, moveIds: [move.id] },
      opponent: { moveIds: ['Growl'] },
      moves: [move],
      rolls: [growl, true, ...HIT, true],
    });

    playMove(turn, 1);

    expect(turn.active(Side.Player).usedOncePerBattleMoveIds).toEqual([
      move.id,
    ]);
    expect(() => playMove(turn, 1)).toThrow(
      `${move.name} can only be used once per battle.`,
    );
  });

  it('refuses a Dynamax move for a Pokémon that is not G-Max', () => {
    const turn = buildTurn({
      player: { moveIds: ['Max Flare'] },
      moves: [maxFlare],
    });

    expect(() => playMove(turn, 1)).toThrow(
      'Only G-Max Pokémon can use Max Flare.',
    );
  });

  it('never picks an opponent move it can no longer use', () => {
    const turn = buildTurn({
      opponent: {
        moveIds: [zMove.id],
        usedOncePerBattleMoveIds: [zMove.id],
      },
      moves: [zMove],
    });

    expect(() => playMove(turn, 1)).toThrow(
      'The opponent has no move it can use.',
    );
  });
});

describe('ailments of the attacker', () => {
  const usesTackle = [
    'move: Pikachu used Tackle!',
    'damage: It dealt 31 HP damage.',
  ];

  it.each([
    {
      name: 'stays frozen',
      before: { ailment: Ailment.Freeze as const },
      rolls: [false],
      after: { ailment: Ailment.Freeze },
      log: ['event: Pikachu is frozen solid!'],
    },
    {
      name: 'thaws out and acts',
      before: { ailment: Ailment.Freeze as const },
      rolls: [true, ...HIT],
      after: { ailment: null },
      damage: 31,
      log: ['detail: Pikachu thawed out!', ...usesTackle],
    },
    {
      name: 'stays asleep and counts down',
      before: { ailment: Ailment.Sleep as const, ailmentTurnsLeft: 2 },
      rolls: [],
      after: { ailment: Ailment.Sleep, ailmentTurnsLeft: 1 },
      log: ['event: Pikachu is fast asleep.'],
    },
    {
      name: 'wakes up and acts',
      before: { ailment: Ailment.Sleep as const, ailmentTurnsLeft: 0 },
      rolls: HIT,
      after: { ailment: null, ailmentTurnsLeft: 0 },
      damage: 31,
      log: ['detail: Pikachu woke up!', ...usesTackle],
    },
    {
      name: 'is fully paralyzed',
      before: { ailment: Ailment.Paralysis as const },
      rolls: [true],
      after: { ailment: Ailment.Paralysis },
      log: ["event: Pikachu is paralyzed! It can't move!"],
    },
    {
      name: 'acts through paralysis',
      before: { ailment: Ailment.Paralysis as const },
      rolls: [false, ...HIT],
      after: { ailment: Ailment.Paralysis },
      damage: 31,
      log: usesTackle,
    },
    {
      name: 'hurts itself in confusion',
      before: { confusionTurnsLeft: 2 },
      rolls: [true],
      after: { confusionTurnsLeft: 1, currentHp: 218 - 31 },
      log: [
        'event: Pikachu is confused!',
        'event: It hurt itself in its confusion!',
        'damage: It dealt 31 HP damage.',
      ],
    },
    {
      name: 'acts while confused',
      before: { confusionTurnsLeft: 2 },
      rolls: [false, ...HIT],
      after: { confusionTurnsLeft: 1, currentHp: 218 },
      damage: 31,
      log: ['event: Pikachu is confused!', ...usesTackle],
    },
    {
      name: 'snaps out of confusion after its last confused turn',
      before: { confusionTurnsLeft: 1 },
      rolls: [false, ...HIT],
      after: { confusionTurnsLeft: 0 },
      damage: 31,
      log: [
        'event: Pikachu is confused!',
        ...usesTackle,
        'event: Pikachu snapped out of its confusion!',
      ],
    },
    {
      name: 'does not count confusion down while asleep',
      before: {
        ailment: Ailment.Sleep as const,
        ailmentTurnsLeft: 1,
        confusionTurnsLeft: 2,
      },
      rolls: [],
      after: { ailmentTurnsLeft: 0, confusionTurnsLeft: 2 },
      log: ['event: Pikachu is fast asleep.'],
    },
  ])('$name', ({ before, rolls, after, damage = 0, log }) => {
    const turn = buildTurn({
      player: before,
      opponent: { moveIds: ['Growl'] },
      rolls: [growl, true, ...rolls, true],
    });

    playMove(turn, 1);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Player)).toMatchObject(after);
    expect(turn.active(Side.Opponent).currentHp).toBe(218 - damage);
    expect(logOf(turn)).toEqual([...log, 'move: The wild Pidgey used Growl!']);
  });

  it('can faint by hurting itself, without snapping out of confusion', () => {
    const turn = buildTurn({
      player: { confusionTurnsLeft: 1, currentHp: 5 },
      opponent: { moveIds: ['Growl'] },
      rolls: [growl, true, true, true],
    });

    expect(playMove(turn, 1)).toBe(BattleStatus.Lost);
    expect(logOf(turn)).toEqual([
      'event: Pikachu is confused!',
      'event: It hurt itself in its confusion!',
      'damage: It dealt 5 HP damage.',
      'event: Pikachu fainted!',
      'move: The wild Pidgey used Growl!',
      'result: You lost...',
    ]);
  });
});

describe('inflicting ailments', () => {
  const statusMove = (name: string, type: PokemonType, ailment: Ailment) =>
    buildMove({ name, type, ailment, power: null });

  const thunderWave = statusMove(
    'Thunder Wave',
    PokemonType.Electric,
    Ailment.Paralysis,
  );
  const ember = buildMove({
    name: 'Ember',
    type: PokemonType.Fire,
    ailment: Ailment.Burn,
    ailmentChance: 10,
  });

  it.each([
    {
      name: 'paralysis from a status move',
      move: thunderWave,
      types: [PokemonType.Normal, PokemonType.Flying],
      rolls: [true, true],
      after: { ailment: Ailment.Paralysis, currentHp: 218 },
      log: ['detail: The wild Pidgey is paralyzed! It may be unable to move!'],
    },
    {
      name: 'a status move against a type it cannot affect',
      move: thunderWave,
      types: [PokemonType.Ground],
      rolls: [true, true],
      after: { ailment: null, currentHp: 218 },
      log: ["detail: It doesn't affect the wild Pidgey..."],
    },
    {
      name: 'a type immune to the ailment',
      move: statusMove('Will-O-Wisp', PokemonType.Fire, Ailment.Burn),
      types: [PokemonType.Fire],
      rolls: [true, true],
      after: { ailment: null, currentHp: 218 },
      log: ['detail: But it failed!'],
    },
    {
      name: 'a target that already has an ailment',
      move: thunderWave,
      types: [PokemonType.Normal],
      ailment: Ailment.Poison as const,
      rolls: [true, true],
      after: { ailment: Ailment.Poison, currentHp: 218 - 27 },
      log: [
        'detail: But it failed!',
        'detail: The wild Pidgey is hurt by poison!',
        'damage: It dealt 27 HP damage.',
      ],
    },
    {
      name: 'sleep for a rolled number of turns',
      move: statusMove('Hypnosis', PokemonType.Psychic, Ailment.Sleep),
      types: [PokemonType.Normal],
      rolls: [true, true, 2],
      after: { ailment: Ailment.Sleep, ailmentTurnsLeft: 2 },
      log: ['detail: The wild Pidgey fell asleep!'],
    },
    {
      name: 'confusion for a rolled number of turns',
      move: statusMove('Supersonic', PokemonType.Normal, Ailment.Confusion),
      types: [PokemonType.Normal],
      rolls: [true, true, 3],
      after: { ailment: null, ailmentTurnsLeft: 0, confusionTurnsLeft: 3 },
      log: ['detail: The wild Pidgey became confused!'],
    },
    {
      name: 'burn from a damaging move',
      move: ember,
      types: [PokemonType.Normal, PokemonType.Flying],
      rolls: [...HIT, true],
      after: { ailment: Ailment.Burn, currentHp: 218 - 31 - 13 },
      log: [
        'damage: It dealt 31 HP damage.',
        'detail: The wild Pidgey was burned!',
        'detail: The wild Pidgey is hurt by its burn!',
        'damage: It dealt 13 HP damage.',
      ],
    },
    {
      name: 'poison from a status move',
      move: statusMove('Poison Powder', PokemonType.Poison, Ailment.Poison),
      types: [PokemonType.Normal],
      rolls: [true, true],
      after: { ailment: Ailment.Poison, currentHp: 218 - 27 },
      log: [
        'detail: The wild Pidgey was poisoned!',
        'detail: The wild Pidgey is hurt by poison!',
        'damage: It dealt 27 HP damage.',
      ],
    },
    {
      name: 'freeze from a damaging move',
      move: buildMove({
        name: 'Ice Beam',
        type: PokemonType.Ice,
        power: 90,
        ailment: Ailment.Freeze,
        ailmentChance: 10,
      }),
      types: [PokemonType.Normal],
      rolls: [...HIT, true],
      after: { ailment: Ailment.Freeze, currentHp: 218 - 70 },
      log: [
        'damage: It dealt 70 HP damage.',
        'detail: The wild Pidgey was frozen solid!',
      ],
    },
    {
      name: 'a resisted move whose ailment roll fails',
      move: ember,
      types: [PokemonType.Water],
      rolls: [...HIT, false],
      after: { ailment: null, currentHp: 218 - 15 },
      log: [
        "detail: It's not very effective...",
        'damage: It dealt 15 HP damage.',
      ],
    },
  ])('$name', ({ move, types, ailment = null, rolls, after, log }) => {
    const turn = buildTurn({
      player: { moveIds: [move.id] },
      opponent: { moveIds: ['Growl'], types, ailment },
      moves: [move],
      rolls: [growl, false, true, ...rolls],
    });

    playMove(turn, 1);

    turn.random.expectAllRollsUsed();
    expect(turn.active(Side.Opponent)).toMatchObject(after);
    expect(logOf(turn)).toEqual([
      'move: The wild Pidgey used Growl!',
      `move: Pikachu used ${move.name}!`,
      ...log,
    ]);
  });
});

describe('the end of a turn', () => {
  it.each([
    {
      name: 'hurts both sides, the player first',
      isPlayerFirst: true,
      currentHp: 218,
      status: BattleStatus.Ongoing,
      hpLeft: [218 - 13, 218 - 27],
      log: [
        'detail: Pikachu is hurt by its burn!',
        'damage: It dealt 13 HP damage.',
        'detail: The wild Pidgey is hurt by poison!',
        'damage: It dealt 27 HP damage.',
      ],
    },
    {
      name: 'spares the opponent once the player, who moved first, faints',
      isPlayerFirst: true,
      currentHp: 5,
      status: BattleStatus.Lost,
      hpLeft: [0, 5],
      log: [
        'detail: Pikachu is hurt by its burn!',
        'damage: It dealt 5 HP damage.',
        'event: Pikachu fainted!',
        'result: You lost...',
      ],
    },
    {
      name: 'spares the player once the opponent, who moved first, faints',
      isPlayerFirst: false,
      currentHp: 5,
      status: BattleStatus.Won,
      hpLeft: [5, 0],
      log: [
        'detail: The wild Pidgey is hurt by poison!',
        'damage: It dealt 5 HP damage.',
        'event: The wild Pidgey fainted!',
        'result: You won!',
      ],
    },
  ])('$name', ({ isPlayerFirst, currentHp, status, hpLeft, log }) => {
    const turn = buildTurn({
      player: { moveIds: ['Growl'], currentHp, ailment: Ailment.Burn },
      opponent: { moveIds: ['Growl'], currentHp, ailment: Ailment.Poison },
      rolls: [growl, isPlayerFirst, true, true],
    });

    expect(playMove(turn, 1)).toBe(status);

    expect([
      turn.active(Side.Player).currentHp,
      turn.active(Side.Opponent).currentHp,
    ]).toEqual(hpLeft);
    expect(logOf(turn).slice(2)).toEqual(log);
  });

  it.each([
    ['a move', null, [true, ...HIT]],
    ['its burn', Ailment.Burn as const, [true, false, ...HIT]],
  ])(
    'credits the knockout by %s to the active Pokémon',
    (_, ailment, rolls) => {
      const turn = buildTurn({
        state: {
          playerSide: { combatants: [eevee(), pikachu()], activeIndex: 1 },
        },
        opponent: { currentHp: 10, ailment },
        rolls: [tackle, ...rolls],
      });

      expect(playMove(turn, 1)).toBe(BattleStatus.Won);

      turn.random.expectAllRollsUsed();
      expect(turn.state.opponentSide.combatants[0].knockedOutBy).toBe(1);
    },
  );

  it.each([
    ['awaits a send-out', [eevee()], BattleStatus.Ongoing, true],
    ['is lost with none left', [], BattleStatus.Lost, false],
  ])(
    'when the player faints, the battle %s',
    (_, bench, status, isAwaitingSendOut) => {
      const turn = buildTurn({
        state: {
          playerSide: {
            combatants: [pikachu({ currentHp: 10 }), ...bench],
            activeIndex: 0,
          },
        },
        rolls: [tackle, false, ...HIT],
      });

      expect(playMove(turn, 1)).toBe(status);
      expect(turn.state.isAwaitingSendOut).toBe(isAwaitingSendOut);
    },
  );

  it("sends out the trainer's next Pokémon after a faint", () => {
    const turn = buildTurn({
      type: BattleType.Trainer,
      state: {
        opponentSide: {
          combatants: [
            pidgey({ currentHp: 10 }),
            pidgey({ speciesId: 'Spearow', hasEnteredField: false }),
          ],
          activeIndex: 0,
        },
        trainer: { id: 'trainer-1', name: 'Hiker Bob', payout: 0 },
      },
      rolls: [tackle, true, ...HIT],
    });

    expect(playMove(turn, 1)).toBe(BattleStatus.Ongoing);

    expect(turn.state.opponentSide.activeIndex).toBe(1);
    expect(turn.state.opponentSide.combatants[0].knockedOutBy).toBe(0);
    expect(turn.active(Side.Opponent)).toMatchObject({
      hasEnteredField: true,
      currentHp: 218,
    });
    expect(logOf(turn).slice(-2)).toEqual([
      'event: Pidgey fainted!',
      'event: Hiker Bob sent out Spearow!',
    ]);
  });

  it('is won only once the whole trainer team has fainted', () => {
    const turn = buildTurn({
      type: BattleType.Trainer,
      state: {
        opponentSide: {
          combatants: [
            pidgey({ currentHp: 0 }),
            pidgey({ speciesId: 'Spearow', currentHp: 10 }),
          ],
          activeIndex: 1,
        },
      },
      rolls: [tackle, true, ...HIT],
    });

    expect(playMove(turn, 1)).toBe(BattleStatus.Won);
    expect(turn.state.opponentSide.activeIndex).toBe(1);
    expect(logOf(turn).slice(-2)).toEqual([
      'event: Spearow fainted!',
      'result: You won!',
    ]);
    expect(turn.state.log.at(-1)?.turn).toBe(2);
  });
});
