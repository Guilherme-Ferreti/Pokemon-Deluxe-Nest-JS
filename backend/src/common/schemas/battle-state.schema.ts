import z from 'zod';
import gameConfig from '../../config/game.config.js';
import { Ailment } from '../types/ailment.enum.js';
import { Area } from '../types/area.enum.js';
import { BattleLogKind } from '../types/battle-log-kind.enum.js';
import { PokemonGender } from '../types/pokemon-gender.enum.js';
import { PokemonType } from '../types/pokemon-type.enum.js';

const { maxLevel, maxBoost, maxActiveMoves } = gameConfig().pokemon;

const count = z.int().min(0);
const level = z.int().min(1).max(maxLevel);

export const combatantSchema = z
  .object({
    pokemonId: z.string().nullable(),
    speciesId: z.string(),
    level,
    boost: count.max(maxBoost),
    isShiny: z.boolean(),
    gender: z.enum(PokemonGender),
    types: z.array(z.enum(PokemonType)).min(1).max(2),
    moveIds: z.array(z.string()).min(1).max(maxActiveMoves),
    maxHp: z.int().min(1),
    currentHp: count,
    ailment: z.enum(Ailment).exclude(['Confusion', 'Unknown']).nullable(),
    ailmentTurnsLeft: count,
    confusionTurnsLeft: count,
    hasEnteredField: z.boolean(),
    usedOncePerBattleMoveIds: z.array(z.string()),
    knockedOutBy: count.nullable(),
  })
  .refine(({ currentHp, maxHp }) => currentHp <= maxHp, {
    path: ['currentHp'],
    error: 'The current HP cannot be above the max HP.',
  });

const battleSideSchema = z
  .object({
    combatants: z.array(combatantSchema).min(1),
    activeIndex: count,
  })
  .refine(({ combatants, activeIndex }) => activeIndex < combatants.length, {
    path: ['activeIndex'],
    error: 'The active index must be of one of the combatants.',
  });

const battleLogEntrySchema = z.object({
  turn: count,
  kind: z.enum(BattleLogKind),
  text: z.string(),
  moveName: z.string().nullable(),
});

const experienceGainSchema = z.object({
  combatantIndex: count,
  earnedExperience: count,
  levelBefore: level,
  levelAfter: level,
  isFromExperienceShare: z.boolean(),
  isAtMaxLevel: z.boolean(),
});

export const battleStateSchema = z.object({
  turn: z.int().min(1),
  playerSide: battleSideSchema,
  opponentSide: battleSideSchema,
  isAwaitingSendOut: z.boolean(),
  log: z.array(battleLogEntrySchema),
  experienceGains: z.array(experienceGainSchema),
  area: z.enum(Area).nullable(),
  caughtPokemonId: z.string().nullable(),
  trainer: z
    .object({ id: z.string().nullable(), name: z.string(), payout: count })
    .nullable(),
  healsAfter: z.boolean(),
});

export type Combatant = z.infer<typeof combatantSchema>;
export type BattleSide = z.infer<typeof battleSideSchema>;
export type BattleLogEntry = z.infer<typeof battleLogEntrySchema>;
export type ExperienceGain = z.infer<typeof experienceGainSchema>;
export type BattleState = z.infer<typeof battleStateSchema>;
