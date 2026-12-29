import { describe, expect, it } from 'vitest';
import { InventoryItemType } from '../../../../../../src/common/types/inventory-item-type.enum.js';
import { makeOfferInputSchema } from '../../../../../../src/features/trading/schemas/inputs/make-offer-input.schema.js';

const ids = (amount: number) =>
  Array.from({ length: amount }, () => crypto.randomUUID());

const items = (itemIds: string[], quantity = 1) =>
  itemIds.map((itemId) => ({
    itemType: InventoryItemType.Pokeball,
    itemId,
    quantity,
  }));

const isValid = (pokemonIds: string[], offered = items([])) =>
  makeOfferInputSchema.safeParse({ pokemonIds, items: offered }).success;

describe('makeOfferInputSchema', () => {
  it('accepts Pokémon, items or both, up to the limits', () => {
    expect(isValid(ids(6))).toBe(true);
    expect(isValid([], items(ids(10)))).toBe(true);
    expect(isValid(ids(6), items(ids(10)))).toBe(true);
  });

  it('refuses an empty offer', () => {
    expect(isValid([])).toBe(false);
  });

  it('refuses more than the limits', () => {
    expect(isValid(ids(7))).toBe(false);
    expect(isValid([], items(ids(11)))).toBe(false);
  });

  it('refuses repeated Pokémon and items', () => {
    const [id] = ids(1);

    expect(isValid([id, id])).toBe(false);
    expect(isValid([], items([id, id]))).toBe(false);
  });

  it('refuses quantities below 1', () => {
    expect(isValid([], items(ids(1), 0))).toBe(false);
  });
});
