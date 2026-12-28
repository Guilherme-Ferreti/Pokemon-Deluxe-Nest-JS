import { Injectable, NotFoundException } from '@nestjs/common';
import { and, asc, eq, inArray } from 'drizzle-orm';
import { ListingStatus } from '../../../common/types/listing-status.enum.js';
import { OfferStatus } from '../../../common/types/offer-status.enum.js';
import { pokemon } from '../../../database/schemas/pokemon.schema.js';
import {
  type TradeListing,
  tradeListings,
} from '../../../database/schemas/trade-listings.schema.js';
import { tradeOfferItems } from '../../../database/schemas/trade-offer-items.schema.js';
import { tradeOfferPokemon } from '../../../database/schemas/trade-offer-pokemon.schema.js';
import { tradeOffers } from '../../../database/schemas/trade-offers.schema.js';
import type { Transaction } from '../../../database/types.js';
import { PokemonInBattleException } from '../../battle/exceptions/pokemon-in-battle.exception.js';
import { PokemonInTowerRunException } from '../../battle/exceptions/pokemon-in-tower-run.exception.js';
import { BattleOngoingService } from '../../battle/services/battle-ongoing.service.js';
import { BattleTowerRunService } from '../../battle/services/battle-tower-run.service.js';
import {
  type InventoryItemInput,
  InventoryService,
} from '../../inventory/services/inventory.service.js';
import { PartyCannotBeEmptyException } from '../../party/exceptions/party-cannot-be-empty.exception.js';
import { PartyService } from '../../party/services/party.service.js';
import { PokemonLockedException } from '../../pokemon/exceptions/pokemon-locked.exception.js';
import { PokemonService } from '../../pokemon/services/pokemon.service.js';
import { ListingNotOpenException } from '../exceptions/listing-not-open.exception.js';
import { OfferNotPendingException } from '../exceptions/offer-not-pending.exception.js';

type ReturnItem = (
  tx: Transaction,
  input: InventoryItemInput,
) => Promise<unknown>;

@Injectable()
export class TradingService {
  constructor(
    private readonly pokemonService: PokemonService,
    private readonly partyService: PartyService,
    private readonly inventoryService: InventoryService,
    private readonly battleOngoingService: BattleOngoingService,
    private readonly battleTowerRunService: BattleTowerRunService,
  ) {}

  async lockListing(tx: Transaction, listingId: string) {
    const [listing] = await tx
      .select()
      .from(tradeListings)
      .where(eq(tradeListings.id, listingId))
      .for('update');

    if (!listing) throw new NotFoundException('Listing not found.');

    return listing;
  }

  ensureListingIsOpen({
    status,
    expiresAt,
  }: Pick<TradeListing, 'status' | 'expiresAt'>) {
    if (status !== ListingStatus.Open || expiresAt <= new Date()) {
      throw new ListingNotOpenException();
    }
  }

  async lockListingOfOffer(tx: Transaction, offerId: string) {
    const byId = eq(tradeOffers.id, offerId);
    const [found] = await tx
      .select({ listingId: tradeOffers.listingId })
      .from(tradeOffers)
      .where(byId);

    if (!found) throw new NotFoundException('Offer not found.');

    const listing = await this.lockListing(tx, found.listingId);
    const [offer] = await tx.select().from(tradeOffers).where(byId);

    return { listing, offer };
  }

  async lockPlayers(
    tx: Transaction,
    { id, userId }: Pick<TradeListing, 'id' | 'userId'>,
  ) {
    const offerers = await tx
      .select({ userId: tradeOffers.userId })
      .from(tradeOffers)
      .where(
        and(
          eq(tradeOffers.listingId, id),
          eq(tradeOffers.status, OfferStatus.Pending),
        ),
      );

    const playerIds = [userId, ...offerers.map((offerer) => offerer.userId)];

    for (const playerId of playerIds.toSorted()) {
      await this.pokemonService.lockOwner(tx, playerId);
    }
  }

  ensureOfferIsPending({ status }: { status: OfferStatus }) {
    if (status !== OfferStatus.Pending) throw new OfferNotPendingException();
  }

  async putPokemonOnHold(
    tx: Transaction,
    userId: string,
    pokemonIds: string[],
  ) {
    if (pokemonIds.length === 0) return;

    const memberIds = await this.partyService.lockMemberIds(tx, userId);
    const idsInBattle = await this.battleOngoingService.listPokemonIdsInBattle(
      tx,
      userId,
    );
    const idsInTowerRun = await this.battleTowerRunService.listPokemonIdsInRun(
      tx,
      userId,
    );
    const leavingPositions: number[] = [];

    for (const pokemonId of pokemonIds.toSorted()) {
      const { name, isLocked, partyPosition } =
        await this.pokemonService.lockPokemonNotOnTradeHold(
          tx,
          userId,
          pokemonId,
        );

      if (isLocked) throw new PokemonLockedException(name);

      if (idsInBattle.includes(pokemonId)) {
        throw new PokemonInBattleException(name);
      }

      if (idsInTowerRun.includes(pokemonId)) {
        throw new PokemonInTowerRunException(name);
      }

      if (partyPosition !== null) leavingPositions.push(partyPosition);
    }

    if (
      leavingPositions.length > 0 &&
      leavingPositions.length >= memberIds.length
    ) {
      throw new PartyCannotBeEmptyException();
    }

    await tx
      .update(pokemon)
      .set({ inParty: false, partyPosition: null, isOnTradeHold: true })
      .where(inArray(pokemon.id, pokemonIds));

    for (const position of leavingPositions.toSorted((a, b) => b - a)) {
      await this.partyService.closeGap(tx, userId, position);
    }
  }

  async releasePokemon(tx: Transaction, pokemonId: string) {
    await tx
      .update(pokemon)
      .set({ isOnTradeHold: false })
      .where(eq(pokemon.id, pokemonId));
  }

  async withdrawOffer(tx: Transaction, offerId: string) {
    await this.closeOffers(tx, [offerId], OfferStatus.Withdrawn, (...args) =>
      this.inventoryService.addItem(...args),
    );
  }

  async declineOffers(tx: Transaction, offerIds: string[]) {
    await this.closeOffers(tx, offerIds, OfferStatus.Declined, (...args) =>
      this.inventoryService.addItemThatFits(...args),
    );
  }

  async declinePendingOffers(tx: Transaction, listingId: string) {
    const pending = await tx
      .select({ id: tradeOffers.id, userId: tradeOffers.userId })
      .from(tradeOffers)
      .where(
        and(
          eq(tradeOffers.listingId, listingId),
          eq(tradeOffers.status, OfferStatus.Pending),
        ),
      );

    await this.declineOffers(
      tx,
      pending.map(({ id }) => id),
    );

    return pending.map(({ userId }) => userId);
  }

  private async closeOffers(
    tx: Transaction,
    offerIds: string[],
    status: OfferStatus.Declined | OfferStatus.Withdrawn,
    returnItem: ReturnItem,
  ) {
    if (offerIds.length === 0) return;

    await tx
      .update(tradeOffers)
      .set({ status })
      .where(inArray(tradeOffers.id, offerIds));

    await tx
      .update(pokemon)
      .set({ isOnTradeHold: false })
      .where(
        inArray(
          pokemon.id,
          tx
            .select({ id: tradeOfferPokemon.pokemonId })
            .from(tradeOfferPokemon)
            .where(inArray(tradeOfferPokemon.offerId, offerIds)),
        ),
      );

    const items = await tx
      .select({
        userId: tradeOffers.userId,
        itemType: tradeOfferItems.itemType,
        itemId: tradeOfferItems.itemId,
        quantity: tradeOfferItems.quantity,
      })
      .from(tradeOfferItems)
      .innerJoin(tradeOffers, eq(tradeOffers.id, tradeOfferItems.offerId))
      .where(inArray(tradeOfferItems.offerId, offerIds))
      .orderBy(asc(tradeOffers.userId), asc(tradeOfferItems.itemId));

    for (const item of items) await returnItem(tx, item);
  }
}
