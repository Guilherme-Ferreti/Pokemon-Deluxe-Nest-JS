import { describe, expect, it } from 'vitest';
import { createListingInputSchema } from '../../../../../../src/features/trading/schemas/inputs/create-listing-input.schema.js';

const parse = (lookingFor?: string | null) =>
  createListingInputSchema.safeParse({
    pokemonId: crypto.randomUUID(),
    lookingFor,
  });

describe('createListingInputSchema', () => {
  it('trims what the player is looking for', () => {
    expect(parse('  A shiny  ').data?.lookingFor).toBe('A shiny');
  });

  it('takes a blank text as nothing', () => {
    expect(parse('   ').data?.lookingFor).toBeNull();
    expect(parse().success).toBe(true);
  });

  it('limits the text to 200 characters', () => {
    expect(parse('a'.repeat(200)).success).toBe(true);
    expect(parse('a'.repeat(201)).success).toBe(false);
  });
});
