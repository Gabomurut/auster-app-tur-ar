ALTER TABLE "tours" ADD COLUMN "precio_nota" text DEFAULT 'por persona' NOT NULL;--> statement-breakpoint
ALTER TABLE "tours" ADD COLUMN "opciones" jsonb DEFAULT '[]'::jsonb NOT NULL;