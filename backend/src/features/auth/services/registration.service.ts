import { Inject, Injectable } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { ConfigType } from '@nestjs/config';
import { InjectDrizzle } from '@nestjs/drizzle';
import { eq, inArray, sql } from 'drizzle-orm';
import { FieldValidationException } from '../../../common/exceptions/field-validation.exception.js';
import { InventoryItemType } from '../../../common/types/inventory-item-type.enum.js';
import { violatedUniqueConstraint } from '../../../common/utils/unique-violation.js';
import gameConfig from '../../../config/game.config.js';
import { pokeballs } from '../../../database/schemas/pokeballs.schema.js';
import { species } from '../../../database/schemas/species.schema.js';
import { users } from '../../../database/schemas/users.schema.js';
import type { Database, Transaction } from '../../../database/types.js';
import { InventoryService } from '../../inventory/services/inventory.service.js';
import { rollGender } from '../../pokemon/mechanics/gender.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import type { RegisterInput } from '../schemas/register-input.schema.js';

const STARTER_BALL = 'poke-ball';

const nameTaken = () =>
  FieldValidationException.field('name', 'That name is taken.');

const emailTaken = () =>
  FieldValidationException.field(
    'email',
    'The given e-mail address has already been taken.',
  );

@Injectable()
export class RegistrationService {
  constructor(
    @InjectDrizzle() private readonly db: Database,
    @Inject(gameConfig.KEY)
    private readonly game: ConfigType<typeof gameConfig>,
    private readonly passwordHasher: PasswordHasher,
    private readonly pokemonService: PokemonService,
    private readonly inventoryService: InventoryService,
  ) {}

  async register(input: RegisterInput) {
    await this.ensureNameIsNotTaken(input.name);
    await this.ensureEmailIsNotTaken(input.email);

    const password = await this.passwordHasher.hash(input.password);

    try {
      return await this.db.transaction(async (tx) => {
        const user = await this.insertUser(tx, input, password);

        await this.giveStarter(tx, user.id, input.starter);
        await this.giveStartingItems(tx, user.id);

        return user;
      });
    } catch (error) {
      switch (violatedUniqueConstraint(error)) {
        case 'users_name_lower_unique':
          throw nameTaken();
        case 'users_email_key':
          throw emailTaken();
        default:
          throw error;
      }
    }
  }

  private async insertUser(
    tx: Transaction,
    input: RegisterInput,
    password: string,
  ) {
    const [user] = await tx
      .insert(users)
      .values({
        name: input.name,
        email: input.email,
        password,
        money: this.game.economy.startingMoney,
      })
      .returning({ id: users.id, name: users.name, email: users.email });

    return user;
  }

  private async giveStarter(tx: Transaction, ownerId: string, slug: string) {
    const [starter] = await tx
      .select({ id: species.id, genderRate: species.genderRate })
      .from(species)
      .where(eq(species.slug, slug));

    const [pokeball] = await tx
      .select({ id: pokeballs.id })
      .from(pokeballs)
      .where(eq(pokeballs.slug, STARTER_BALL));

    if (!starter || !pokeball) {
      throw new Error(
        `"${slug}" or "${STARTER_BALL}" is missing: seed the database.`,
      );
    }

    await this.pokemonService.create(tx, {
      ownerId,
      species: starter,
      pokeballId: pokeball.id,
      level: this.game.registration.starterLevel,
      gender: rollGender(starter.genderRate),
      isShiny: false,
      joinPartyIfRoom: true,
    });
  }

  private async giveStartingItems(tx: Transaction, userId: string) {
    const quantities: Record<string, number> =
      this.game.registration.startingItems.pokeballs;

    const balls = await tx
      .select({ id: pokeballs.id, slug: pokeballs.slug })
      .from(pokeballs)
      .where(inArray(pokeballs.slug, Object.keys(quantities)));

    for (const ball of balls) {
      await this.inventoryService.addItem(tx, {
        userId,
        itemType: InventoryItemType.Pokeball,
        itemId: ball.id,
        quantity: quantities[ball.slug],
      });
    }
  }

  private async ensureNameIsNotTaken(name: string) {
    const count = await this.db.$count(
      users,
      eq(sql`lower(${users.name})`, name.toLowerCase()),
    );

    if (count > 0) throw nameTaken();
  }

  private async ensureEmailIsNotTaken(email: string) {
    const count = await this.db.$count(users, eq(users.email, email));

    if (count > 0) throw emailTaken();
  }
}
