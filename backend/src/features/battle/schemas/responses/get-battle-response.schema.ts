import z from 'zod';
import {
  battleStateSchema,
  type BattleLogEntry,
  combatantSchema,
} from '../../../../common/schemas/battle-state.schema.js';
import { BattleStatus } from '../../../../common/types/battle-status.enum.js';
import { BattleType } from '../../../../common/types/battle-type.enum.js';
import { EliteFourRunStatus } from '../../../../common/types/elite-four-run-status.enum.js';
import { PokemonType } from '../../../../common/types/pokemon-type.enum.js';
import { Region } from '../../../../common/types/region.enum.js';
import { moveSchema } from '../../../../database/schemas/moves.schema.js';
import { speciesSchema } from '../../../../database/schemas/species.schema.js';
import {
  displayBackSprite,
  displayFrontSprite,
  displayName,
  displayPortrait,
} from '../../../pokemon/mechanics/appearance.js';

const { gender, isShiny, level, types, ailment, currentHp, maxHp } =
  combatantSchema.shape;

const describedCombatantSchema = z.object({
  gender,
  isShiny,
  level,
  types,
  ailment,
  currentHp,
  maxHp,
  isFainted: z.boolean(),
  statMultipliers: z.object({
    hp: z.number(),
    attack: z.number(),
    damageTaken: z.number(),
  }),
  species: speciesSchema.pick({ name: true, sprites: true, portraits: true }),
  moves: z.array(
    moveSchema
      .pick({
        id: true,
        name: true,
        type: true,
        power: true,
        isZMove: true,
        isDynamaxMove: true,
      })
      .extend({ slot: z.number() }),
  ),
});

const teamMemberSchema = describedCombatantSchema.extend({
  isActive: z.boolean(),
});

const playerTeamMemberSchema = teamMemberSchema.transform(
  ({ species, ...rest }) => ({
    ...rest,
    name: displayName(species.name, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
    sprite: displayBackSprite(species.sprites, rest.gender, rest.isShiny),
  }),
);

const opponentTeamMemberSchema = teamMemberSchema
  .extend({ isRevealed: z.boolean() })
  .transform(({ species, isRevealed, ...rest }) => ({
    isRevealed,
    ...rest,
    name: displayName(species.name, rest.isShiny),
    portrait: displayPortrait(species.portraits, rest.isShiny),
    sprite: displayFrontSprite(species.sprites, rest.gender, rest.isShiny),
  }));

const gymSchema = z.object({
  region: z.enum(Region),
  position: z.number(),
  type: z.enum(PokemonType).nullable(),
  badge: z
    .object({
      name: z.string(),
      earnedCount: z.number(),
      totalCount: z.number(),
      isNew: z.boolean(),
    })
    .nullable(),
});

const eliteFourRunSchema = z.object({
  region: z.enum(Region),
  status: z.enum(EliteFourRunStatus),
  championPrize: z.number(),
  battleNumber: z.number(),
  steps: z.array(
    z.object({
      name: z.string(),
      isBeaten: z.boolean(),
      isCurrent: z.boolean(),
    }),
  ),
});

const towerRunSchema = z.object({
  floor: z.number(),
  topFloor: z.number(),
  isActive: z.boolean(),
  hasBattleEndedRun: z.boolean(),
  isCheckpointCleared: z.boolean(),
  floorBattlePoints: z.number(),
  floorsClimbed: z.number(),
  battlePointsEarned: z.number(),
  nextCheckpoint: z.number(),
  isNewBest: z.boolean(),
});

const pokeballSchema = z
  .object({
    id: z.string(),
    slug: z.string(),
    name: z.string(),
    sprite: z.string().nullable(),
    quantity: z.number(),
    catchRateMultiplier: z.number(),
    multiplier: z.number(),
  })
  .transform(({ catchRateMultiplier, multiplier, ...rest }) => ({
    ...rest,
    multiplier: Math.round(multiplier * 10) / 10,
    isBoosted: multiplier > catchRateMultiplier,
  }));

export const getBattleResponseSchema = battleStateSchema
  .pick({
    turn: true,
    area: true,
    isAwaitingSendOut: true,
    log: true,
    experienceGains: true,
  })
  .extend({
    id: z.string(),
    type: z.enum(BattleType),
    status: z.enum(BattleStatus),
    team: z.array(playerTeamMemberSchema),
    opponentTeam: z.array(opponentTeamMemberSchema).min(1),
    trainer: z.object({ name: z.string(), shortName: z.string() }).nullable(),
    gym: gymSchema.nullable(),
    eliteFourRun: eliteFourRunSchema.nullable(),
    towerRun: towerRunSchema.nullable(),
    payout: z.object({ amount: z.number(), fullAmount: z.number() }).nullable(),
    pokeballs: z.array(pokeballSchema),
    caughtPokemon: z
      .object({
        id: z.string(),
        inParty: z.boolean(),
        pokeball: z.object({ name: z.string() }),
      })
      .nullable(),
  })
  .transform(
    ({
      turn,
      status,
      log,
      team,
      opponentTeam,
      pokeballs,
      experienceGains,
      caughtPokemon,
      ...rest
    }) => {
      const hasEnded = status !== BattleStatus.Ongoing;

      return {
        ...rest,
        status,
        turn: hasEnded ? Math.max(1, turn - 1) : turn,
        log: groupByTurn(log, hasEnded ? turn : null),
        team,
        opponent:
          opponentTeam.find(({ isActive }) => isActive) ?? opponentTeam[0],
        opponentTeam: opponentTeam.map((member) =>
          member.isRevealed
            ? { ...member, isRevealed: true as const }
            : { isActive: false, isRevealed: false as const },
        ),
        pokeballs: pokeballs.toSorted(
          (a, b) =>
            Number(b.isBoosted) - Number(a.isBoosted) ||
            b.multiplier - a.multiplier ||
            a.name.localeCompare(b.name),
        ),
        experienceGains: experienceGains
          .filter((gain) => gain.earnedExperience > 0 || gain.isAtMaxLevel)
          .map(({ combatantIndex, ...gain }) => {
            const { name, portrait, gender } = team[combatantIndex];

            return { ...gain, name, portrait, gender };
          }),
        caughtPokemon: caughtPokemon && {
          id: caughtPokemon.id,
          inParty: caughtPokemon.inParty,
          pokeballName: caughtPokemon.pokeball.name,
        },
      };
    },
  );

/** The latest turn comes first, with its entries in the order they happened. */
function groupByTurn(log: BattleLogEntry[], endTurn: number | null) {
  const turns = [...new Set(log.map(({ turn }) => turn))];

  return turns
    .toSorted((a, b) => b - a)
    .map((turn) => ({
      turn,
      isEnd: turn === endTurn,
      entries: log
        .filter((entry) => entry.turn === turn)
        .map(({ kind, text, moveName }) => ({ kind, text, moveName })),
    }));
}
