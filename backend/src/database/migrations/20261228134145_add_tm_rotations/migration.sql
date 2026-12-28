CREATE TABLE "tm_rotations" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"date" date NOT NULL UNIQUE,
	"move_ids" uuid[] NOT NULL
);
