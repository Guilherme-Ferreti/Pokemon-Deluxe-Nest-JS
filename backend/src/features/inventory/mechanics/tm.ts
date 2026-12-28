import type { Move } from '../../../database/schemas/moves.schema.js';

type TmMove = Pick<Move, 'slug' | 'name' | 'type' | 'power' | 'tmCode'>;

const SPRITES_URL =
  'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items';

export const tmName = ({ tmCode, name }: Pick<TmMove, 'tmCode' | 'name'>) =>
  `TM ${tmCode.replace('TM', '')} ${name}`;

export function toTmItem(move: TmMove) {
  return {
    slug: move.slug,
    name: tmName(move),
    sprite: `${SPRITES_URL}/tm-${move.type}.png`,
    description: tmDescription(move),
  };
}

function tmDescription({ name, type, power }: TmMove) {
  const article = /^[aeiou]/.test(type) ? 'an' : 'a';
  const typeName = type.charAt(0).toUpperCase() + type.slice(1);

  return power === null
    ? `Teaches ${name}, ${article} ${typeName}-type status move.`
    : `Teaches ${name}, ${article} ${typeName}-type move with ${power} power.`;
}
