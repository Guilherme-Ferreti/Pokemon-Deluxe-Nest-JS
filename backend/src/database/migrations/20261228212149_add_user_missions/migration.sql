CREATE TYPE "mission_difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TYPE "mission_goal" AS ENUM('catch-pokemon', 'catch-pokemon-of-type', 'catch-pokemon-in-area', 'catch-shiny', 'catch-legendary', 'catch-pokemon-at-level', 'win-battles', 'win-wild-battles', 'win-trainer-battles', 'beat-gym', 'earn-region-badges', 'become-champion', 'climb-tower-floors', 'hatch-eggs', 'evolve-pokemon', 'mega-evolve', 'reach-level', 'reach-boost', 'teach-tms', 'spend-money', 'make-trades', 'keep-daily-streak');--> statement-breakpoint
CREATE TYPE "mission_kind" AS ENUM('daily', 'achievement', 'streak-bonus');--> statement-breakpoint
CREATE TABLE "user_missions" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"kind" "mission_kind" NOT NULL,
	"achievement_slug" varchar(50),
	"date" date,
	"difficulty" "mission_difficulty",
	"description" varchar(255) NOT NULL,
	"goal" "mission_goal" NOT NULL,
	"goal_parameters" jsonb DEFAULT '{}' NOT NULL,
	"target" integer NOT NULL,
	"progress" integer DEFAULT 0 NOT NULL,
	"reward" jsonb NOT NULL,
	"completed_at" timestamp with time zone,
	"claimed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "user_missions_user_id_achievement_slug_unique" UNIQUE("user_id","achievement_slug"),
	CONSTRAINT "user_missions_user_id_date_difficulty_unique" UNIQUE("user_id","date","difficulty"),
	CONSTRAINT "user_missions_progress_range" CHECK ("progress" between 0 and "target")
);
--> statement-breakpoint
CREATE INDEX "user_missions_user_id_kind_idx" ON "user_missions" ("user_id","kind");--> statement-breakpoint
ALTER TABLE "user_missions" ADD CONSTRAINT "user_missions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;