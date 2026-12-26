CREATE TYPE "inventory_item_type" AS ENUM('pokeball', 'evolution-item', 'tm', 'special-item');--> statement-breakpoint
CREATE TYPE "ailment" AS ENUM('burn', 'confusion', 'freeze', 'paralysis', 'poison', 'sleep', 'unknown');--> statement-breakpoint
CREATE TYPE "move_category" AS ENUM('damage', 'ailment', 'damage-ailment');--> statement-breakpoint
CREATE TYPE "move_damage_class" AS ENUM('physical', 'special', 'status');--> statement-breakpoint
CREATE TYPE "pokeball_type" AS ENUM('standard', 'special', 'apricorn');--> statement-breakpoint
CREATE TYPE "special_item_category" AS ENUM('boost-stone', 'key-item');--> statement-breakpoint
CREATE TYPE "pokemon_gender" AS ENUM('genderless', 'male', 'female');--> statement-breakpoint
CREATE TYPE "gender_rate" AS ENUM('-1', '0', '1', '2', '4', '6', '7', '8');--> statement-breakpoint
CREATE TYPE "generation" AS ENUM('1', '2', '3', '4', '5', '6', '7', '8', '9');--> statement-breakpoint
CREATE TYPE "pokemon_type" AS ENUM('normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy');--> statement-breakpoint
CREATE TABLE "evolution_items" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"slug" varchar(50) NOT NULL UNIQUE,
	"name" varchar(50) NOT NULL,
	"description" varchar(255) NOT NULL,
	"sprite" varchar(255),
	"price" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "evolution_items_price_positive" CHECK ("price" > 0)
);
--> statement-breakpoint
CREATE TABLE "inventory_items" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"item_type" "inventory_item_type" NOT NULL,
	"item_id" uuid NOT NULL,
	"quantity" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "inventory_items_user_id_item_type_item_id_unique" UNIQUE("user_id","item_type","item_id"),
	CONSTRAINT "inventory_items_quantity_range" CHECK ("quantity" between 0 and 9999)
);
--> statement-breakpoint
CREATE TABLE "moves" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"slug" varchar(50) NOT NULL UNIQUE,
	"name" varchar(50) NOT NULL,
	"type" "pokemon_type" NOT NULL,
	"category" "move_category" NOT NULL,
	"damage_class" "move_damage_class" NOT NULL,
	"power" smallint,
	"accuracy" smallint NOT NULL,
	"pp" smallint NOT NULL,
	"ailment" "ailment",
	"ailment_chance" smallint,
	"flinch_chance" smallint,
	"min_hits" smallint,
	"max_hits" smallint,
	"is_z_move" boolean DEFAULT false NOT NULL,
	"is_dynamax_move" boolean DEFAULT false NOT NULL,
	"generation" "generation" NOT NULL,
	"tm_code" varchar(5) NOT NULL UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "moves_power_positive" CHECK ("power" > 0),
	CONSTRAINT "moves_accuracy_range" CHECK ("accuracy" between 1 and 100),
	CONSTRAINT "moves_pp_positive" CHECK ("pp" > 0),
	CONSTRAINT "moves_ailment_chance_range" CHECK ("ailment_chance" between 1 and 100),
	CONSTRAINT "moves_flinch_chance_range" CHECK ("flinch_chance" between 1 and 100),
	CONSTRAINT "moves_min_hits_positive" CHECK ("min_hits" > 0),
	CONSTRAINT "moves_hits_order" CHECK ("min_hits" <= "max_hits"),
	CONSTRAINT "moves_hits_both_or_neither" CHECK (("min_hits" is null) = ("max_hits" is null))
);
--> statement-breakpoint
CREATE TABLE "pokeballs" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"slug" varchar(50) NOT NULL UNIQUE,
	"name" varchar(50) NOT NULL,
	"description" varchar(255) NOT NULL,
	"sprite" varchar(255),
	"type" "pokeball_type" NOT NULL,
	"catch_rate_multiplier" numeric(4,1) NOT NULL,
	"price" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "pokeballs_catch_rate_multiplier_positive" CHECK ("catch_rate_multiplier" > 0),
	CONSTRAINT "pokeballs_price_positive" CHECK ("price" > 0)
);
--> statement-breakpoint
CREATE TABLE "pokemon_moves" (
	"pokemon_id" uuid,
	"move_id" uuid,
	"slot" smallint,
	CONSTRAINT "pokemon_moves_pkey" PRIMARY KEY("pokemon_id","move_id"),
	CONSTRAINT "pokemon_moves_pokemon_id_slot_unique" UNIQUE("pokemon_id","slot"),
	CONSTRAINT "pokemon_moves_slot_range" CHECK ("slot" between 1 and 4)
);
--> statement-breakpoint
CREATE TABLE "pokemon" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"original_user_id" uuid,
	"species_id" uuid NOT NULL,
	"level" smallint DEFAULT 1 NOT NULL,
	"experience" integer DEFAULT 0 NOT NULL,
	"boost" smallint DEFAULT 0 NOT NULL,
	"in_party" boolean DEFAULT false NOT NULL,
	"party_position" smallint,
	"is_shiny" boolean DEFAULT false NOT NULL,
	"is_locked" boolean DEFAULT false NOT NULL,
	"is_on_trade_hold" boolean DEFAULT false NOT NULL,
	"gender" "pokemon_gender" NOT NULL,
	"pokeball_id" uuid NOT NULL,
	"caught_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "pokemon_level_range" CHECK ("level" between 1 and 100),
	CONSTRAINT "pokemon_experience_not_negative" CHECK ("experience" >= 0),
	CONSTRAINT "pokemon_boost_range" CHECK ("boost" between 0 and 100),
	CONSTRAINT "pokemon_party_position_range" CHECK ("party_position" between 1 and 6),
	CONSTRAINT "pokemon_party_position_only_in_party" CHECK ("in_party" = ("party_position" is not null))
);
--> statement-breakpoint
CREATE TABLE "special_items" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"slug" varchar(50) NOT NULL UNIQUE,
	"name" varchar(50) NOT NULL,
	"description" varchar(255) NOT NULL,
	"sprite" varchar(255),
	"category" "special_item_category" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL
);
--> statement-breakpoint
CREATE TABLE "species_base_moves" (
	"species_id" uuid,
	"move_id" uuid,
	CONSTRAINT "species_base_moves_pkey" PRIMARY KEY("species_id","move_id")
);
--> statement-breakpoint
CREATE TABLE "species_evolutions" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"from_species_id" uuid NOT NULL,
	"into_species_id" uuid NOT NULL,
	"evolution_item_id" uuid,
	"min_level" smallint,
	"gender" "pokemon_gender",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "species_evolutions_from_into_species_unique" UNIQUE("from_species_id","into_species_id"),
	CONSTRAINT "species_evolutions_min_level_positive" CHECK ("min_level" > 0)
);
--> statement-breakpoint
CREATE TABLE "species" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"slug" varchar(50) NOT NULL UNIQUE,
	"name" varchar(50) NOT NULL,
	"types" "pokemon_type"[] NOT NULL,
	"pokedex_number" smallint NOT NULL,
	"pokedex_order" smallint NOT NULL UNIQUE,
	"genus" varchar(100) NOT NULL,
	"text_entry" varchar(255) NOT NULL,
	"sprites" jsonb NOT NULL,
	"portraits" jsonb NOT NULL,
	"traits" jsonb DEFAULT '[]' NOT NULL,
	"generation" "generation" NOT NULL,
	"catch_rate" smallint,
	"gender_rate" "gender_rate" NOT NULL,
	"egg_obtainable" boolean DEFAULT false NOT NULL,
	"evolution_stage" smallint DEFAULT 1 NOT NULL,
	"wild_min_level" smallint,
	"wild_max_level" smallint,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "species_types_count" CHECK (cardinality("types") between 1 and 2),
	CONSTRAINT "species_pokedex_number_positive" CHECK ("pokedex_number" > 0),
	CONSTRAINT "species_pokedex_order_positive" CHECK ("pokedex_order" > 0),
	CONSTRAINT "species_catch_rate_range" CHECK ("catch_rate" between 1 and 255),
	CONSTRAINT "species_evolution_stage_positive" CHECK ("evolution_stage" > 0),
	CONSTRAINT "species_wild_min_level_range" CHECK ("wild_min_level" between 1 and 100),
	CONSTRAINT "species_wild_max_level_range" CHECK ("wild_max_level" between 1 and 100),
	CONSTRAINT "species_wild_levels_order" CHECK ("wild_min_level" <= "wild_max_level"),
	CONSTRAINT "species_wild_levels_both_or_neither" CHECK (("wild_min_level" is null) = ("wild_max_level" is null))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"name" varchar(20) NOT NULL,
	"email" varchar(255) NOT NULL UNIQUE,
	"email_verified_at" timestamp with time zone,
	"password" varchar(255) NOT NULL,
	"purchased_incubator_indexes" jsonb DEFAULT '[]' NOT NULL,
	"money" integer DEFAULT 0 NOT NULL,
	"mission_streak" integer DEFAULT 0 NOT NULL,
	"streak_last_completed_on" date,
	"last_reroll_on" date,
	"is_xp_share_enabled" boolean DEFAULT false NOT NULL,
	"best_tower_floor" integer DEFAULT 0 NOT NULL,
	"battle_points" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "users_money_not_negative" CHECK ("money" >= 0),
	CONSTRAINT "users_mission_streak_not_negative" CHECK ("mission_streak" >= 0),
	CONSTRAINT "users_best_tower_floor_range" CHECK ("best_tower_floor" between 0 and 1000),
	CONSTRAINT "users_battle_points_not_negative" CHECK ("battle_points" >= 0)
);
--> statement-breakpoint
CREATE INDEX "inventory_items_item_type_item_id_idx" ON "inventory_items" ("item_type","item_id");--> statement-breakpoint
CREATE INDEX "moves_name_idx" ON "moves" ("name");--> statement-breakpoint
CREATE INDEX "pokemon_moves_move_id_idx" ON "pokemon_moves" ("move_id");--> statement-breakpoint
CREATE INDEX "pokemon_user_id_in_party_party_position_idx" ON "pokemon" ("user_id","in_party","party_position");--> statement-breakpoint
CREATE INDEX "pokemon_user_id_species_id_is_shiny_idx" ON "pokemon" ("user_id","species_id","is_shiny");--> statement-breakpoint
CREATE INDEX "pokemon_species_id_is_shiny_idx" ON "pokemon" ("species_id","is_shiny");--> statement-breakpoint
CREATE INDEX "pokemon_original_user_id_idx" ON "pokemon" ("original_user_id");--> statement-breakpoint
CREATE INDEX "species_base_moves_move_id_idx" ON "species_base_moves" ("move_id");--> statement-breakpoint
CREATE INDEX "species_evolutions_into_species_id_idx" ON "species_evolutions" ("into_species_id");--> statement-breakpoint
CREATE INDEX "species_name_idx" ON "species" ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "users_name_lower_unique" ON "users" (lower("name"));--> statement-breakpoint
ALTER TABLE "inventory_items" ADD CONSTRAINT "inventory_items_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pokemon_moves" ADD CONSTRAINT "pokemon_moves_pokemon_id_pokemon_id_fkey" FOREIGN KEY ("pokemon_id") REFERENCES "pokemon"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pokemon_moves" ADD CONSTRAINT "pokemon_moves_move_id_moves_id_fkey" FOREIGN KEY ("move_id") REFERENCES "moves"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pokemon" ADD CONSTRAINT "pokemon_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "pokemon" ADD CONSTRAINT "pokemon_original_user_id_users_id_fkey" FOREIGN KEY ("original_user_id") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "pokemon" ADD CONSTRAINT "pokemon_species_id_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id");--> statement-breakpoint
ALTER TABLE "pokemon" ADD CONSTRAINT "pokemon_pokeball_id_pokeballs_id_fkey" FOREIGN KEY ("pokeball_id") REFERENCES "pokeballs"("id");--> statement-breakpoint
ALTER TABLE "species_base_moves" ADD CONSTRAINT "species_base_moves_species_id_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "species_base_moves" ADD CONSTRAINT "species_base_moves_move_id_moves_id_fkey" FOREIGN KEY ("move_id") REFERENCES "moves"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "species_evolutions" ADD CONSTRAINT "species_evolutions_from_species_id_species_id_fkey" FOREIGN KEY ("from_species_id") REFERENCES "species"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "species_evolutions" ADD CONSTRAINT "species_evolutions_into_species_id_species_id_fkey" FOREIGN KEY ("into_species_id") REFERENCES "species"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "species_evolutions" ADD CONSTRAINT "species_evolutions_evolution_item_id_evolution_items_id_fkey" FOREIGN KEY ("evolution_item_id") REFERENCES "evolution_items"("id");