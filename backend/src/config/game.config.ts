import { registerAs } from '@nestjs/config';
import { InventoryItemType } from '../common/types/inventory-item-type.enum.js';

export default registerAs('game', () => ({
  user: {
    maxIncubators: 10, // Number of incubator slots in the Nursery, bought one at a time.
    maxBoxSize: 9999, // Most Pokémon a player can own; catching or hatching more is refused.
    maxPartySize: 6, // Most Pokémon in a player's party; a caught Pokémon joins it while there is room.
  },

  registration: {
    starters: [
      // First-stage starters a new player can choose from, three per region.
      'bulbasaur',
      'charmander',
      'squirtle',
      'chikorita',
      'cyndaquil',
      'totodile',
      'treecko',
      'torchic',
      'mudkip',
      'turtwig',
      'chimchar',
      'piplup',
      'snivy',
      'tepig',
      'oshawott',
      'chespin',
      'fennekin',
      'froakie',
      'rowlet',
      'litten',
      'popplio',
      'grookey',
      'scorbunny',
      'sobble',
      'sprigatito',
      'fuecoco',
      'quaxly',
    ],
    starterLevel: 5, // Level of the starter a new player chooses.
    startingItems: {
      pokeballs: {
        // Balls a new player starts with, by slug and quantity.
        'poke-ball': 20,
        'great-ball': 5,
      },
    },
  },

  economy: {
    startingMoney: 2000, // Pokédollars a new player starts with, enough for 10 Poké Balls.
  },

  shop: {
    dailyTmCount: 10, // TMs for sale each day, the same for every player.
    sellBackRatio: 0.5, // Share of an item's price paid when the player sells it back.
    confirmPurchaseOver: 10000, // Purchases costing more than this ask the player to confirm first.

    tmPrices: {
      statusMove: 3000, // Cost for a TM of a move with no power.
      byMinPower: [
        // Cost for a TM by the lowest power it needs, checked from the top.
        { minPower: 90, price: 10000 },
        { minPower: 60, price: 5000 },
        { minPower: 0, price: 2000 },
      ],
    },
  },

  inventory: {
    maxStack: 9999, // Most units of one item (ball, evolution item) a player can hold.
  },

  incubation: {
    hatchTimeInHours: 24, // Hours an egg incubates before it is ready to hatch.
    priceStep: 5000, // Money each next incubator costs more than the last; the first is free.
  },

  pokemon: {
    maxLevel: 100, // Highest level a Pokémon can reach.
    maxBoost: 100, // Highest boost a Pokémon can reach with boost stones.
    experiencePerLevel: 1000, // XP needed to go up one level.
    maxActiveMoves: 4, // Number of active move slots a Pokémon uses in battle.
    shinyChance: 1, // 1% chance that a hatched egg or a wild Pokémon is shiny.

    stats: {
      maxLevelHp: 400, // Max HP of a level 100 Pokémon with no boost and no shine.
      levelBonus: 10, // How close low and high levels are in strength (higher = smaller gap).
      damageScale: 77, // How much damage a Pokémon deals for its level (higher = less damage).
      shinyHpMultiplier: 1.25, // Extra max HP a shiny Pokémon has (1.25 = 25% more).
      shinyDamageDoneMultiplier: 1.25, // Extra damage a shiny Pokémon deals (1.25 = 25% more).
      shinyDamageTakenMultiplier: 0.75, // Damage a shiny Pokémon takes (0.75 = 25% less).
    },
  },

  boost: {
    safeUntil: 20, // Boost below which a boost stone always works (from +20 → +21 it can fail).
    failureStep: 1, // Failure chance in % each boost level adds from safeUntil (1 = +20 → +21 fails 1%, +99 → +100 fails 80%).
  },

  experience: {
    base: 250, // XP for defeating a Pokémon of the same level in a wild battle.
    minRatio: 0.1, // Lowest opponent level ÷ own level counted (0.1 = a much stronger Pokémon still gets 10%).
    maxRatio: 3, // Highest opponent level ÷ own level counted (3 = at most triple XP).
    knockoutMultiplier: 1.5, // Extra XP for the Pokémon that knocked the opponent out (1.5 = 50% more).
    xpShareRatio: 0.5, // Share of the formula the XP Share gives Pokémon that never came out (0.5 = half).

    battleBonuses: {
      wild: 1, // XP multiplier in wild battles.
      trainer: 1.5, // XP multiplier in trainer battles.
      gym: 2, // XP multiplier in gym battles.
      'elite-four': 2, // XP multiplier in Elite Four and Champion battles.
      'battle-tower': 1, // XP multiplier in Battle Tower battles.
    },
  },

  exploration: {
    legendaryChance: 0.2, // 0.2% chance (1 in 500) that an encounter is a legendary or mythical, when the area has any.
    stageWeights: { 1: 85, 2: 12, 3: 3 }, // Weights of each evolution stage in an encounter (85% unevolved, 12% second, 3% third).
    trainerChance: 5, // 5% chance (1 in 20) that an explore meets a generated trainer instead of a wild Pokémon.
    trainerMinTeamSize: 1, // Fewest Pokémon a trainer met while exploring has.
    trainerMaxTeamSize: 3, // Most Pokémon a trainer met while exploring has.
  },

  catching: {
    lowHpBonus: 1.5, // Extra catch chance as HP falls (1.5 = up to 150% more at 0 HP).
    nightStartsAt: 18, // Server hour night starts, when the Dusk Ball is boosted.
    nightEndsAt: 6, // Server hour night ends.
    nestBallMax: 3, // Highest Nest Ball multiplier, against the lowest-level Pokémon.
    nestBallUntilLevel: 20, // Wild level from which the Nest Ball is back to 1x.
    ailmentMultipliers: {
      // Catch chance multiplier for each status effect; any other is 1.
      sleep: 2,
      freeze: 2,
      paralysis: 1.5,
      burn: 1.5,
      poison: 1.5,
    },
  },

  battle: {
    stabMultiplier: 1.5, // Extra damage when the move's type is one of the attacker's types (1.5 = 50% more).
    criticalHitMultiplier: 1.5, // Extra damage a critical hit deals (1.5 = 50% more).
    criticalHitChance: 6.25, // 6.25% chance (1 in 16) that a hit is critical.
    damageRandomMin: 0.85, // Lowest random damage roll per hit (0.85 = a hit can deal down to 85%).
    keepEndedDays: 7, // Days an ended battle is kept before it is deleted.
    endScreenMinutes: 10, // Minutes after a battle ends that the battle page still shows its end screen.

    ailments: {
      burnDamagePercentage: 6.25, // Share of max HP a burned Pokémon loses at the end of each turn (6.25 = 1/16).
      burnDamageDoneMultiplier: 0.5, // Damage a burned Pokémon deals (0.5 = half).
      poisonDamagePercentage: 12.5, // Share of max HP a poisoned Pokémon loses at the end of each turn (12.5 = 1/8).
      paralysisChance: 25, // 25% chance that a paralyzed Pokémon can't act on its turn.
      sleepMinTurns: 1, // Fewest turns a Pokémon stays asleep.
      sleepMaxTurns: 3, // Most turns a Pokémon stays asleep.
      freezeThawChance: 20, // 20% chance that a frozen Pokémon thaws out at the start of its turn.
      confusionMinTurns: 1, // Fewest turns a Pokémon stays confused.
      confusionMaxTurns: 4, // Most turns a Pokémon stays confused.
      confusionSelfHitChance: 33, // 33% chance that a confused Pokémon hits itself instead of acting.
      confusionSelfHitPower: 40, // Power of the typeless hit a confused Pokémon deals to itself.
    },
  },

  missions: {
    streakBonusEvery: 7, // Days of finishing all 3 dailies in a row that earn a streak bonus (at 7, 14, 21…).
    streakBonusReward: {
      // Reward of each streak bonus, in the stored MissionReward format.
      money: 0,
      items: [
        {
          itemType: InventoryItemType.SpecialItem,
          slug: 'boost-stone',
          quantity: 1,
        },
      ],
    },
  },

  trainers: {
    minPayoutRatio: 0.1, // Least share of a trainer's full payout a win pays, however much the player outlevels it (0.1 = 10%).
    explorePayoutPerLevel: 100, // Full payout of a trainer met while exploring, per level of its team's average level.
    championPrize: 30_000, // Paid the first time a player beats a region's Champion, with no level reduction.
  },

  battleTower: {
    topFloor: 1000, // Last floor of the Battle Tower.
    playerTeamSize: 6, // Pokémon the player brings to a run, from the party or the Box.
    firstCheckpoint: 10, // First checkpoint floor (full heal); also the first gap between checkpoints.
    checkpointGapStep: 5, // How much longer each gap between checkpoints is than the one before (10, 25, 45, 70, 100…).
    floorsPerBoost: 9, // Floors past the max level per +1 opponent boost (+100 at floor 1,000).
    teamSize: 3, // Opponent Pokémon on a normal floor.
    checkpointTeamSize: 6, // Opponent Pokémon on a checkpoint floor.
    pointsPerFloor: 1, // Battle Points for each floor won.
    pointsPerCheckpointNumber: 5, // Extra Battle Points at a checkpoint, times its number (5 x 2 = 10 at the 2nd checkpoint).
    legendariesAfterFloor: 50, // Opponent teams include legendaries and mythicals only after this floor.
    runSummaryMinutes: 60, // Minutes after a run ends that the Battle Tower page still shows its summary.
    boxPickerSize: 30, // Most Box Pokémon the team picker lists at once; search to find others.
  },

  trading: {
    listingFee: 500, // Pokédollars to list a Pokémon; refunded if the listing expires without a trade.
    listingDays: 7, // Days a listing stays open before it expires.
    maxOfferPokemon: 6, // Most Pokémon one offer can hold.
    maxOfferItems: 10, // Most different items one offer can hold.
    lookingForMaxLength: 200, // Most characters in a listing's "Looking for" text.
    marketPageSize: 24, // Listings per page on the Trade market.
    recentTradesSize: 10, // Recent trades listed under the Trade market.
    candidatePickerSize: 30, // Pokémon shown at once in the listing and offer pickers.
    historySize: 50, // Finished listings and offers shown under My trades → History.
  },

  dashboard: {
    latestCaptures: 10, // Captures listed in the Dashboard's latest captures feed.
    recentTrades: 5, // Trades listed in the Dashboard's recent trades feed.
  },

  social: {
    notableLevel: 60, // Lowest catch level that makes a capture notable for the feed.
    latestCaptures: 20, // Captures listed in the latest captures feed.
    playersPageSize: 20, // Players listed per page in the player search.
  },

  notifications: {
    listSize: 20, // Most recent notifications the bell lists.
  },
}));
