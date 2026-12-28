CREATE TYPE "battle_status" AS ENUM('ongoing', 'won', 'lost', 'forfeited', 'caught');--> statement-breakpoint
CREATE TYPE "battle_type" AS ENUM('wild', 'trainer', 'gym', 'elite-four', 'battle-tower');--> statement-breakpoint
CREATE TABLE "battles" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"type" "battle_type" NOT NULL,
	"status" "battle_status" DEFAULT 'ongoing'::"battle_status" NOT NULL,
	"state" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL
);
--> statement-breakpoint
CREATE INDEX "battles_user_id_status_idx" ON "battles" ("user_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "battles_user_id_ongoing_unique" ON "battles" ("user_id") WHERE "status" = 'ongoing';--> statement-breakpoint
ALTER TABLE "battles" ADD CONSTRAINT "battles_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;