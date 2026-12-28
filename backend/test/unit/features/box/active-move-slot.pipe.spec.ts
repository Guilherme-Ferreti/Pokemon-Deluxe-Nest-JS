import { NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import gameConfig from '../../../../src/config/game.config.js';
import { ActiveMoveSlotPipe } from '../../../../src/features/box/pipes/active-move-slot.pipe.js';

describe('ActiveMoveSlotPipe', () => {
  const pipe = new ActiveMoveSlotPipe(gameConfig());

  it.each(['1', '4'])('accepts %s', (value) => {
    expect(pipe.transform(value)).toBe(Number(value));
  });

  it.each(['0', '5', '-1', '1.5', 'first', ''])('rejects "%s"', (value) => {
    expect(() => pipe.transform(value)).toThrow(NotFoundException);
  });
});
