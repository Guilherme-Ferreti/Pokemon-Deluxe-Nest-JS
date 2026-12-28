CREATE TYPE "tower_run_status" AS ENUM('active', 'ended');--> statement-breakpoint
CREATE TABLE "tower_runs" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"battle_id" uuid UNIQUE,
	"status" "tower_run_status" DEFAULT 'active'::"tower_run_status" NOT NULL,
	"floor" integer DEFAULT 1 NOT NULL,
	"team" jsonb NOT NULL,
	"battle_points_earned" integer DEFAULT 0 NOT NULL,
	"is_new_best" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "tower_runs_user_id_active_unique" ON "tower_runs" ("user_id") WHERE "status" = 'active';--> statement-breakpoint
ALTER TABLE "tower_runs" ADD CONSTRAINT "tower_runs_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "tower_runs" ADD CONSTRAINT "tower_runs_battle_id_battles_id_fkey" FOREIGN KEY ("battle_id") REFERENCES "battles"("id") ON DELETE SET NULL;