CREATE TYPE "region" AS ENUM('kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola', 'galar', 'paldea');--> statement-breakpoint
CREATE TYPE "trainer_category" AS ENUM('townsfolk', 'outdoors', 'water', 'fighters', 'mystics', 'experts');--> statement-breakpoint
CREATE TYPE "trainer_role" AS ENUM('trainer', 'gym-leader', 'elite-four', 'champion');--> statement-breakpoint
CREATE TABLE "trainer_victories" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"user_id" uuid NOT NULL,
	"trainer_id" uuid NOT NULL,
	"wins" integer DEFAULT 0 NOT NULL,
	"first_won_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL,
	CONSTRAINT "trainer_victories_user_id_trainer_id_unique" UNIQUE("user_id","trainer_id")
);
--> statement-breakpoint
CREATE TABLE "trainers" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"slug" varchar(50) NOT NULL UNIQUE,
	"name" varchar(50) NOT NULL,
	"trainer_class" varchar(50) NOT NULL,
	"sprite" varchar(255),
	"role" "trainer_role" NOT NULL,
	"category" "trainer_category",
	"region" "region",
	"badge_name" varchar(50),
	"gym_type" "pokemon_type",
	"position" smallint DEFAULT 0 NOT NULL,
	"payout" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT NULL
);
--> statement-breakpoint
CREATE INDEX "trainer_victories_trainer_id_idx" ON "trainer_victories" ("trainer_id");--> statement-breakpoint
CREATE INDEX "trainers_role_region_position_idx" ON "trainers" ("role","region","position");--> statement-breakpoint
ALTER TABLE "trainer_victories" ADD CONSTRAINT "trainer_victories_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "trainer_victories" ADD CONSTRAINT "trainer_victories_trainer_id_trainers_id_fkey" FOREIGN KEY ("trainer_id") REFERENCES "trainers"("id") ON DELETE CASCADE;