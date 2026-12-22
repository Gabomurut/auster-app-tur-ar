import { boolean, date, index, integer, jsonb, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export type Dia = { titulo: string; detalle: string };
export type Opcion = { nombre: string; detalle: string; precio: number | null };

export const tours = pgTable("tours", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  titulo: text().notNull(),
  resumen: text().notNull().default(""),
  descripcion: text().notNull().default(""),
  regiones: text().array().notNull().default([]),
  tipos: text().array().notNull().default([]),
  fechaTexto: text().notNull().default(""),
  duracion: text().notNull().default(""),
  precio: integer(),
  moneda: text().notNull().default("USD"),
  precioNota: text().notNull().default("por persona"),
  opciones: jsonb().$type<Opcion[]>().notNull().default([]),
  incluye: text().array().notNull().default([]),
  noIncluye: text().array().notNull().default([]),
  itinerario: jsonb().$type<Dia[]>().notNull().default([]),
  itinerarioUrl: text().notNull().default(""),
  portada: text().notNull().default(""),
  galeria: text().array().notNull().default([]),
  destacado: boolean().notNull().default(false),
  publicado: boolean().notNull().default(false),
  mostrarHasta: date(),
  cupos: integer(),
  precioHasta: date(),
  creado: timestamp({ withTimezone: true }).notNull().defaultNow(),
  actualizado: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const banners = pgTable("banners", {
  id: serial().primaryKey(),
  imagen: text().notNull().default(""),
  titulo: text().notNull(),
  bajada: text().notNull().default(""),
  botonTexto: text().notNull().default(""),
  botonUrl: text().notNull().default(""),
  orden: integer().notNull().default(0),
  activo: boolean().notNull().default(true),
});

export const consultas = pgTable(
  "consultas",
  {
    id: serial().primaryKey(),
    nombre: text().notNull(),
    email: text().notNull(),
    telefono: text().notNull().default(""),
    viajeros: text().notNull().default(""),
    fecha: text().notNull().default(""),
    mensaje: text().notNull().default(""),
    tourId: integer().references(() => tours.id, { onDelete: "set null" }),
    tourTitulo: text().notNull().default(""),
    estado: text().notNull().default("nueva"),
    origen: text().notNull().default(""),
    creada: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("consultas_creada").on(t.creada)],
);

export type Ajustes = {
  cotizacion: number | null;
  resenas: { url: string; puntaje: string; cantidad: string };
  cifras: string[];
  nosotros: { titulo: string; texto: string; foto: string };
  destinos: Record<string, string>;
  testimonios: { nombre: string; viaje: string; texto: string }[];
  preguntas: { pregunta: string; respuesta: string }[];
};

// Una sola fila (id 1) con los contenidos generales del sitio
export const ajustes = pgTable("ajustes", { id: integer().primaryKey(), datos: jsonb().$type<Ajustes>().notNull() });

// Intentos fallidos de ingreso, para frenar pruebas de clave en serie
export const intentos = pgTable("intentos", {
  id: serial().primaryKey(),
  origen: text().notNull(),
  cuando: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

// Consultas a Google por día, para no pasar del cupo gratuito
export const usos = pgTable("usos", { dia: date().primaryKey(), cantidad: integer().notNull().default(0) });

export type Tour = typeof tours.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type Consulta = typeof consultas.$inferSelect;
