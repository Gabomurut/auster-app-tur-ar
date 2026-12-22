CREATE TABLE "ajustes" (
	"id" integer PRIMARY KEY NOT NULL,
	"datos" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tours" ADD COLUMN "cupos" integer;--> statement-breakpoint
ALTER TABLE "tours" ADD COLUMN "precio_hasta" date;