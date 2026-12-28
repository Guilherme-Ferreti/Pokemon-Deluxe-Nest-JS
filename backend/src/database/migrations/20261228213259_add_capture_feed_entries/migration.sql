CREATE TYPE "catch_source" AS ENUM('wild', 'egg');--> statement-breakpoint
CREATE TABLE "capture_feed_entries" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"species_id" uuid NOT NULL,
	"level" smallint NOT NULL,
	"is_shiny" boolean NOT NULL,
	"source" "catch_source" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "capture_feed_entries_level_range" CHECK ("level" between 1 and 100)
);
--> statement-breakpoint
CREATE INDEX "capture_feed_entries_created_at_idx" ON "capture_feed_entries" ("created_at");--> statement-breakpoint
ALTER TABLE "capture_feed_entries" ADD CONSTRAINT "capture_feed_entries_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "capture_feed_entries" ADD CONSTRAINT "capture_feed_entries_species_id_species_id_fkey" FOREIGN KEY ("species_id") REFERENCES "species"("id") ON DELETE CASCADE;