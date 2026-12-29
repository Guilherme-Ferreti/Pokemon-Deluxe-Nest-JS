ALTER TABLE "users" ADD COLUMN "username" varchar(20);--> statement-breakpoint
-- Turns the names of existing players into usernames: anything but letters and
-- numbers becomes "_", and a number is added when an older player has the same.
DO $$
DECLARE
	player record;
	base text;
	candidate text;
	suffix integer;
BEGIN
	FOR player IN SELECT "id", "name" FROM "users" ORDER BY "created_at", "id" LOOP
		base := trim(BOTH '_' FROM regexp_replace(player."name", '[^A-Za-z0-9]+', '_', 'g'));

		IF length(base) < 3 THEN
			base := trim(BOTH '_' FROM 'Player_' || base);
		END IF;

		candidate := base;
		suffix := 1;

		WHILE EXISTS (SELECT 1 FROM "users" WHERE "username" = candidate) LOOP
			suffix := suffix + 1;
			candidate := rtrim(left(base, 19 - length(suffix::text)), '_') || '_' || suffix;
		END LOOP;

		UPDATE "users" SET "username" = candidate WHERE "id" = player."id";
	END LOOP;
END $$;--> statement-breakpoint
UPDATE "notifications"
SET "data" = ("notifications"."data" - 'playerName') || jsonb_build_object(
	'playerUsername',
	coalesce(
		(SELECT "username" FROM "users" WHERE "users"."name" = "notifications"."data"->>'playerName'),
		"notifications"."data"->>'playerName'
	)
)
WHERE "data" ? 'playerName';--> statement-breakpoint
DROP INDEX "users_name_lower_unique";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "username" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" DROP COLUMN "name";--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_username_key" UNIQUE("username");
