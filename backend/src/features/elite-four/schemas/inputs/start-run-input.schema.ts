import z from 'zod';
import { Region } from '../../../../common/types/region.enum.js';

export const startRunInputSchema = z.object({ region: z.enum(Region) });

export type StartRunInput = z.infer<typeof startRunInputSchema>;
