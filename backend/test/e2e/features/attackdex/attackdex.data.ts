import { inArray } from 'drizzle-orm';
import { Ailment } from '../../../../src/common/types/ailment.enum.js';
import { Generation } from '../../../../src/common/types/generation.enum.js';
import { MoveCategory } from '../../../../src/common/types/move-category.enum.js';
import { MoveDamageClass } from '../../../../src/common/types/move-damage-class.enum.js';
import { PokemonType } from '../../../../src/common/types/pokemon-type.enum.js';
import {
  type NewMove,
  moves,
} from '../../../../src/database/schemas/moves.schema.js';
import type { Database } from '../../../../src/database/types.js';

const FILLER_COUNT = 50;

const buildMove = (
  name: string,
  tmCode: string,
  attributes: Partial<NewMove> = {},
): NewMove => ({
  slug: name.toLowerCase().replaceAll(' ', '-'),
  name,
  type: PokemonType.Normal,
  category: MoveCategory.Damage,
  damageClass: MoveDamageClass.Physical,
  accuracy: 100,
  pp: 10,
  generation: Generation.One,
  tmCode,
  ...attributes,
});

/**
 * Every name has "Attackdex" in it, to tell these moves from the ones of other
 * files. The fillers come last by name and push the list onto a second page.
 * Returns a function that deletes them all.
 */
export async function insertAttackdexData(db: Database) {
  const inserted = await db
    .insert(moves)
    .values([
      buildMove('Attackdex Flame', 'AT001', {
        type: PokemonType.Fire,
        category: MoveCategory.DamageAilment,
        power: 90,
        ailment: Ailment.Burn,
        ailmentChance: 10,
      }),
      buildMove('Attackdex Bite', 'AT002', {
        type: PokemonType.Dark,
        power: 60,
        accuracy: 95,
        flinchChance: 30,
      }),
      buildMove('Attackdex Dream', 'AT003', {
        type: PokemonType.Psychic,
        category: MoveCategory.Ailment,
        damageClass: MoveDamageClass.Status,
        accuracy: 60,
        ailment: Ailment.Sleep,
        ailmentChance: 100,
      }),
      buildMove('Attackdex Catastropika', 'AT004', {
        type: PokemonType.Electric,
        power: 210,
        isZMove: true,
      }),
      buildMove('Attackdex Airstream', 'AT005', {
        type: PokemonType.Flying,
        power: 130,
        isDynamaxMove: true,
      }),
      ...Array.from({ length: FILLER_COUNT }, (_, index) => {
        const number = String(index + 1).padStart(2, '0');

        return buildMove(`Filler Attackdex ${number}`, `AF0${number}`, {
          power: 1,
        });
      }),
    ])
    .returning({ id: moves.id });

  const ids = inserted.map(({ id }) => id);

  return async () => {
    await db.delete(moves).where(inArray(moves.id, ids));
  };
}
