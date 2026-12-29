import z from 'zod';
import { InventoryItemType } from '../../../../common/types/inventory-item-type.enum.js';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';
import { toTmItem } from '../../../inventory/mechanics/tm.js';

const itemSchema = z
  .object({ name: z.string(), sprite: z.string().nullable() })
  .nullable();

const tmSchema = moveSchema
  .pick({ slug: true, name: true, type: true, power: true, tmCode: true })
  .transform((move) => {
    const { name, sprite } = toTmItem(move);

    return { name, sprite };
  })
  .nullable();

export const tradedItemSchema = z
  .object({
    itemType: z.enum(InventoryItemType),
    itemId: z.string(),
    quantity: z.number(),
    pokeball: itemSchema,
    evolutionItem: itemSchema,
    tm: tmSchema,
    specialItem: itemSchema,
  })
  .transform(({ pokeball, evolutionItem, tm, specialItem, ...rest }) => ({
    ...rest,
    ...(pokeball ?? evolutionItem ?? tm ?? specialItem)!,
  }));
