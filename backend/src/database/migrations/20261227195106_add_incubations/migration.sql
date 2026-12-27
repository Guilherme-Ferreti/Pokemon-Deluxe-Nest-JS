CREATE TABLE "incubations" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"incubator_index" smallint NOT NULL,
	"species_id" uuid NOT NULL,
	"gender" "pokemon_gender" NOT NULL,
	"is_shiny" boolean DEFAULT false NOT NULL,
	"ready_to_hatch_at" timestamp with time zone NOT NULL,
	"hatched_at" timestamp with time zone,
	"caught_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "incubations_incubator_index_range" CHECK ("incubator_index" between 1 and 10)
);
--> statement-breakpoint
CREATE INDEX "incubations_user_id_incubator_index_idx" ON "incubations" ("user_id","incubator_index");--> statement-breakpoint
CREATE UNIQUE INDEX "incubations_user_id_incubator_index_active_unique" ON "incubations" ("user_id","incubator_index") WHERE "caught_at" is null;--> statement-breakpoint
ALTER TABLE "incubations" ADD CONSTRAINT "incubations_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "incubations" ADD CONSTRAINT "incubations_species_id_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE;