import z from 'zod';

export const chooseCombatantInputSchema = z.object({
  combatantIndex: z.int().min(0),
});

export type ChooseCombatantInput = z.infer<typeof chooseCombatantInputSchema>;
