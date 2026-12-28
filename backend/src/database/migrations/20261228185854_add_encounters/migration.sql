CREATE TYPE "area" AS ENUM('meadow', 'forest', 'coast', 'volcano', 'power-plant', 'cave', 'snowy-peak', 'haunted-tower', 'ancient-ruins');--> statement-breakpoint
CREATE TABLE "encounters" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL UNIQUE,
	"area" "area" NOT NULL,
	"species_id" uuid NOT NULL,
	"level" smallint NOT NULL,
	"gender" "pokemon_gender" NOT NULL,
	"is_shiny" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "encounters_level_range" CHECK ("level" between 1 and 100)
);
--> statement-breakpoint
ALTER TABLE "encounters" ADD CONSTRAINT "encounters_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "encounters" ADD CONSTRAINT "encounters_species_id_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE;