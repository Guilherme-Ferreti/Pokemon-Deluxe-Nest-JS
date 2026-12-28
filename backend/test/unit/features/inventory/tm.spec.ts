import { describe, expect, it } from 'vitest';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import { toTmItem } from '../../../../src/features/inventory/mechanics/tm.js';

const iceBeam = {
  slug: 'ice-beam',
  name: 'Ice Beam',
  type: PokemonType.Ice,
  power: 90,
  tmCode: 'TM395',
};

describe('toTmItem', () => {
  it('names the TM after its number and move, with the sprite of its type', () => {
    expect(toTmItem(iceBeam)).toEqual({
      slug: 'ice-beam',
      name: 'TM 395 Ice Beam',
      sprite:
        'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/tm-ice.png',
      description: 'Teaches Ice Beam, an Ice-type move with 90 power.',
    });
  });

  it.each([
    [
      { name: 'Earthquake', type: PokemonType.Ground, power: 100 },
      'Teaches Earthquake, a Ground-type move with 100 power.',
    ],
    [
      { name: 'Thunder Wave', type: PokemonType.Electric, power: null },
      'Teaches Thunder Wave, an Electric-type status move.',
    ],
  ])('describes the move %o', (attributes, description) => {
    expect(toTmItem({ ...iceBeam, ...attributes }).description).toBe(
      description,
    );
  });
});
