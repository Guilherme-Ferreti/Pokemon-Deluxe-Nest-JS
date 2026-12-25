import { registerAs } from '@nestjs/config';

export default registerAs('game', () => ({
  user: {
    maxIncubators: 10, // Number of incubator slots in the Nursery, bought one at a time.
    maxBoxSize: 9999, // Most Pokémon a player can own; catching or hatching more is refused.
    maxPartySize: 6, // Most Pokémon in a player's party; a caught Pokémon joins it while there is room.
  },

  pokemon: {
    maxLevel: 100, // Highest level a Pokémon can reach.
    maxBoost: 100, // Highest boost a Pokémon can reach with boost stones.
    maxActiveMoves: 4, // Number of active move slots a Pokémon uses in battle.
  },
}));
