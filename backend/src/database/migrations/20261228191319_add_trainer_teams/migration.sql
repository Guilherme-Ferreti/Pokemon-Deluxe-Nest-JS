CREATE TABLE "trainer_pokemon_moves" (
	"trainer_pokemon_id" uuid,
	"move_id" uuid,
	"slot" smallint NOT NULL,
	CONSTRAINT "trainer_pokemon_moves_pkey" PRIMARY KEY("trainer_pokemon_id","move_id"),
	CONSTRAINT "trainer_pokemon_moves_trainer_pokemon_id_slot_unique" UNIQUE("trainer_pokemon_id","slot")
);
--> statement-breakpoint
CREATE TABLE "trainer_pokemon" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"trainer_id" uuid NOT NULL,
	"species_id" uuid NOT NULL,
	"level" smallint NOT NULL,
	"boost" smallint DEFAULT 0 NOT NULL,
	"is_shiny" boolean DEFAULT false NOT NULL,
	"gender" "pokemon_gender" NOT NULL,
	"position" smallint NOT NULL,
	CONSTRAINT "trainer_pokemon_trainer_id_position_unique" UNIQUE("trainer_id","position")
);
--> statement-breakpoint
ALTER TABLE "encounters" ADD COLUMN "trainer" jsonb;--> statement-breakpoint
ALTER TABLE "encounters" ALTER COLUMN "species_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "encounters" ALTER COLUMN "level" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "encounters" ALTER COLUMN "gender" DROP NOT NULL;--> statement-breakpoint
CREATE INDEX "trainer_pokemon_moves_move_id_idx" ON "trainer_pokemon_moves" ("move_id");--> statement-breakpoint
CREATE INDEX "trainer_pokemon_species_id_idx" ON "trainer_pokemon" ("species_id");--> statement-breakpoint
ALTER TABLE "trainer_pokemon_moves" ADD CONSTRAINT "trainer_pokemon_moves_2W8EYtQXAw28_fkey" FOREIGN KEY ("trainer_pokemon_id") REFERENCES "trainer_pokemon"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trainer_pokemon_moves" ADD CONSTRAINT "trainer_pokemon_moves_move_id_moves_id_fkey" FOREIGN KEY ("move_id") REFERENCES "moves"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trainer_pokemon" ADD CONSTRAINT "trainer_pokemon_trainer_id_trainers_id_fkey" FOREIGN KEY ("trainer_id") REFERENCES "trainers"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trainer_pokemon" ADD CONSTRAINT "trainer_pokemon_species_id_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "encounters" ADD CONSTRAINT "encounters_pokemon_or_trainer" CHECK (num_nonnulls("species_id", "level", "gender") = case when "trainer" is null then 3 else 0 end);