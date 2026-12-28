CREATE TYPE "listing_status" AS ENUM('open', 'traded', 'cancelled', 'expired');--> statement-breakpoint
CREATE TYPE "offer_status" AS ENUM('pending', 'accepted', 'declined', 'withdrawn');--> statement-breakpoint
CREATE TABLE "trade_listings" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"pokemon_id" uuid NOT NULL,
	"looking_for" varchar(200),
	"status" "listing_status" DEFAULT 'open'::"listing_status" NOT NULL,
	"fee" integer NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"traded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "trade_listings_fee_not_negative" CHECK ("fee" >= 0),
	CONSTRAINT "trade_listings_traded_at_only_when_traded" CHECK (("status" = 'traded') = ("traded_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "trade_offer_items" (
	"offer_id" uuid,
	"item_type" "inventory_item_type",
	"item_id" uuid,
	"quantity" smallint NOT NULL,
	CONSTRAINT "trade_offer_items_pkey" PRIMARY KEY("offer_id","item_type","item_id"),
	CONSTRAINT "trade_offer_items_quantity_range" CHECK ("quantity" between 1 and 9999)
);
--> statement-breakpoint
CREATE TABLE "trade_offer_pokemon" (
	"offer_id" uuid,
	"pokemon_id" uuid,
	CONSTRAINT "trade_offer_pokemon_pkey" PRIMARY KEY("offer_id","pokemon_id")
);
--> statement-breakpoint
CREATE TABLE "trade_offers" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"listing_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"status" "offer_status" DEFAULT 'pending'::"offer_status" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL
);
--> statement-breakpoint
CREATE INDEX "trade_listings_status_expires_at_idx" ON "trade_listings" ("status","expires_at");--> statement-breakpoint
CREATE INDEX "trade_listings_user_id_status_idx" ON "trade_listings" ("user_id","status");--> statement-breakpoint
CREATE INDEX "trade_listings_pokemon_id_idx" ON "trade_listings" ("pokemon_id");--> statement-breakpoint
CREATE INDEX "trade_listings_traded_at_idx" ON "trade_listings" ("traded_at");--> statement-breakpoint
CREATE UNIQUE INDEX "trade_listings_pokemon_id_open_unique" ON "trade_listings" ("pokemon_id") WHERE "status" = 'open';--> statement-breakpoint
CREATE INDEX "trade_offer_pokemon_pokemon_id_idx" ON "trade_offer_pokemon" ("pokemon_id");--> statement-breakpoint
CREATE INDEX "trade_offers_listing_id_status_idx" ON "trade_offers" ("listing_id","status");--> statement-breakpoint
CREATE INDEX "trade_offers_user_id_status_idx" ON "trade_offers" ("user_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "trade_offers_listing_id_user_id_pending_unique" ON "trade_offers" ("listing_id","user_id") WHERE "status" = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "trade_offers_listing_id_accepted_unique" ON "trade_offers" ("listing_id") WHERE "status" = 'accepted';--> statement-breakpoint
ALTER TABLE "trade_listings" ADD CONSTRAINT "trade_listings_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trade_listings" ADD CONSTRAINT "trade_listings_pokemon_id_pokemon_id_fkey" FOREIGN KEY ("pokemon_id") REFERENCES "pokemon"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trade_offer_items" ADD CONSTRAINT "trade_offer_items_offer_id_trade_offers_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "trade_offers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trade_offer_pokemon" ADD CONSTRAINT "trade_offer_pokemon_offer_id_trade_offers_id_fkey" FOREIGN KEY ("offer_id") REFERENCES "trade_offers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trade_offer_pokemon" ADD CONSTRAINT "trade_offer_pokemon_pokemon_id_pokemon_id_fkey" FOREIGN KEY ("pokemon_id") REFERENCES "pokemon"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trade_offers" ADD CONSTRAINT "trade_offers_listing_id_trade_listings_id_fkey" FOREIGN KEY ("listing_id") REFERENCES "trade_listings"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trade_offers" ADD CONSTRAINT "trade_offers_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;