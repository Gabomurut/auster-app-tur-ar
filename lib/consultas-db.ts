import "server-only";
import { and, asc, desc, eq, gte, isNull, or, arrayContains, sql } from "drizzle-orm";
import { db } from "./db";
import { ajustes, banners, tours, type Ajustes } from "./esquema";
import { hoy } from "./util";

const visible = () => and(eq(tours.publicado, true), or(isNull(tours.mostrarHasta), gte(tours.mostrarHasta, hoy())));
const orden = [desc(tours.destacado), sql`${tours.mostrarHasta} asc nulls last`, desc(tours.id)];

export const toursVisibles = (f: { region?: string; tipo?: string } = {}) =>
  db.select().from(tours)
    .where(and(visible(), f.region ? arrayContains(tours.regiones, [f.region]) : undefined, f.tipo ? arrayContains(tours.tipos, [f.tipo]) : undefined))
    .orderBy(...orden);

export const tourPorSlug = async (slug: string) =>
  (await db.select().from(tours).where(and(visible(), eq(tours.slug, slug))).limit(1))[0];

export const bannersActivos = () => db.select().from(banners).where(eq(banners.activo, true)).orderBy(asc(banners.orden), asc(banners.id));

const VACIO: Ajustes = { cotizacion: null, resenas: { url: "", puntaje: "", cantidad: "" }, cifras: [], nosotros: { titulo: "", texto: "", foto: "" }, destinos: {}, testimonios: [], preguntas: [] };
export const leerAjustes = async (): Promise<Ajustes> => ({ ...VACIO, ...(await db.select().from(ajustes).where(eq(ajustes.id, 1)))[0]?.datos });
