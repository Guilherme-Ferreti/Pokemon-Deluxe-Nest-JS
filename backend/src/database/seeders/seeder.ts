import { drizzle } from 'drizzle-orm/node-postgres';
import databaseConfig from '../../config/database.config.js';
import * as speciesSeeder from './species.seeder.js';
import * as speciesEvolutionsSeeder from './species-evolutions.seeder.js';
import * as evolutionItemsSeeder from './evolution-items.seeder.js';
import * as specialItemsSeeder from './special-items.seeder.js';
import * as pokeballsSeeder from './pokeballs.seeder.js';
import * as movesSeeder from './moves.seeder.js';
import * as speciesBaseMovesSeeder from './species-base-moves.seeder.js';
import * as trainersSeeder from './trainers.seeder.js';
import * as usersSeeder from './users.seeder.js';
import * as tradingSeeder from './trading.seeder.js';
import * as capturesSeeder from './captures.seeder.js';
import * as notificationsSeeder from './notifications.seeder.js';
import * as playerProgressSeeder from './player-progress.seeder.js';

const db = drizzle({ connection: databaseConfig().connection });

try {
  await db.transaction(async (tx) => {
    await pokeballsSeeder.run(tx);
    await movesSeeder.run(tx);
    await evolutionItemsSeeder.run(tx);
    await specialItemsSeeder.run(tx);
    await speciesSeeder.run(tx);
    await speciesEvolutionsSeeder.run(tx);
    await speciesBaseMovesSeeder.run(tx);
    await trainersSeeder.run(tx);

    if (process.env.NODE_ENV !== 'production') {
      const userId = await usersSeeder.run(tx);

      await tradingSeeder.run(tx, userId);
      await capturesSeeder.run(tx, userId);
      await notificationsSeeder.run(tx, userId);
      await playerProgressSeeder.run(tx);
    }
  });

  console.log('Seeding complete.');
} catch (error) {
  console.error('Seeding failed, all changes were rolled back.', error);

  process.exitCode = 1;
} finally {
  await db.$client.end();
}
