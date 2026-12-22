CREATE TABLE "banners" (
	"id" serial PRIMARY KEY NOT NULL,
	"imagen" text DEFAULT '' NOT NULL,
	"titulo" text NOT NULL,
	"bajada" text DEFAULT '' NOT NULL,
	"boton_texto" text DEFAULT '' NOT NULL,
	"boton_url" text DEFAULT '' NOT NULL,
	"orden" integer DEFAULT 0 NOT NULL,
	"activo" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "consultas" (
	"id" serial PRIMARY KEY NOT NULL,
	"nombre" text NOT NULL,
	"email" text NOT NULL,
	"telefono" text DEFAULT '' NOT NULL,
	"viajeros" text DEFAULT '' NOT NULL,
	"fecha" text DEFAULT '' NOT NULL,
	"mensaje" text DEFAULT '' NOT NULL,
	"tour_id" integer,
	"tour_titulo" text DEFAULT '' NOT NULL,
	"estado" text DEFAULT 'nueva' NOT NULL,
	"origen" text DEFAULT '' NOT NULL,
	"creada" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "intentos" (
	"id" serial PRIMARY KEY NOT NULL,
	"origen" text NOT NULL,
	"cuando" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tours" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"titulo" text NOT NULL,
	"resumen" text DEFAULT '' NOT NULL,
	"descripcion" text DEFAULT '' NOT NULL,
	"regiones" text[] DEFAULT '{}' NOT NULL,
	"tipos" text[] DEFAULT '{}' NOT NULL,
	"fecha_texto" text DEFAULT '' NOT NULL,
	"duracion" text DEFAULT '' NOT NULL,
	"precio" integer,
	"moneda" text DEFAULT 'USD' NOT NULL,
	"incluye" text[] DEFAULT '{}' NOT NULL,
	"no_incluye" text[] DEFAULT '{}' NOT NULL,
	"itinerario" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"itinerario_url" text DEFAULT '' NOT NULL,
	"portada" text DEFAULT '' NOT NULL,
	"galeria" text[] DEFAULT '{}' NOT NULL,
	"destacado" boolean DEFAULT false NOT NULL,
	"publicado" boolean DEFAULT false NOT NULL,
	"mostrar_hasta" date,
	"creado" timestamp with time zone DEFAULT now() NOT NULL,
	"actualizado" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tours_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "consultas" ADD CONSTRAINT "consultas_tour_id_tours_id_fk" FOREIGN KEY ("tour_id") REFERENCES "public"."tours"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "consultas_creada" ON "consultas" USING btree ("creada");