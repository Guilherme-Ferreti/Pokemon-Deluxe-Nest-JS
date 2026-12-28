CREATE TYPE "elite_four_run_status" AS ENUM('active', 'won', 'lost', 'quit');--> statement-breakpoint
CREATE TABLE "elite_four_runs" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"battle_id" uuid UNIQUE,
	"region" "region" NOT NULL,
	"stage" smallint DEFAULT 1 NOT NULL,
	"status" "elite_four_run_status" DEFAULT 'active'::"elite_four_run_status" NOT NULL,
	"champion_prize" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "elite_four_runs_user_id_active_unique" ON "elite_four_runs" ("user_id") WHERE "status" = 'active';--> statement-breakpoint
ALTER TABLE "elite_four_runs" ADD CONSTRAINT "elite_four_runs_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "elite_four_runs" ADD CONSTRAINT "elite_four_runs_battle_id_battles_id_fkey" FOREIGN KEY ("battle_id") REFERENCES "battles"("id") ON DELETE SET NULL;