import { NotFoundException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import gameConfig from '../../../../src/config/game.config.js';
import { IncubatorIndexPipe } from '../../../../src/features/nursery/pipes/incubator-index.pipe.js';

describe('IncubatorIndexPipe', () => {
  const pipe = new IncubatorIndexPipe(gameConfig());

  it.each(['1', '10'])('accepts %s', (value) => {
    expect(pipe.transform(value)).toBe(Number(value));
  });

  it.each(['0', '11', '-1', '1.5', 'first', ''])('rejects "%s"', (value) => {
    expect(() => pipe.transform(value)).toThrow(NotFoundException);
  });
});
