import { sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { usos } from "@/lib/esquema";
import { GOOGLE_PLACE_ID } from "@/lib/sitio";
import { hoy } from "@/lib/util";

export const dynamic = "force-dynamic";

export type Resena = { autor: string; perfil: string; foto: string; estrellas: number; cuando: string; texto: string; enlace: string };

// Google regala 1.000 consultas por mes de este tipo: 32 por día no llegan a pasarlas.
const TOPE_DIARIO = 32;

type Google = {
  reviews?: {
    rating?: number; relativePublishTimeDescription?: string; googleMapsUri?: string;
    text?: { text?: string }; originalText?: { text?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }[];
};

const nada = (status = 200) => Response.json({ resenas: [] }, { status, headers: { "Cache-Control": "no-store" } });
const segura = (u?: string) => (u?.startsWith("https://") ? u : "");

// Las condiciones de Google no permiten guardar reseñas: se piden en vivo y no se cachean.
export async function GET(pedido: Request) {
  const clave = process.env.GOOGLE_PLACES_API_KEY;
  if (!clave || pedido.headers.get("sec-fetch-site") !== "same-origin") return nada();
  try {
    const [uso] = await db.insert(usos).values({ dia: hoy(), cantidad: 1 })
      .onConflictDoUpdate({ target: usos.dia, set: { cantidad: sql`${usos.cantidad} + 1` }, setWhere: sql`${usos.cantidad} < ${TOPE_DIARIO}` })
      .returning();
    if (!uso) return nada();
    const r = await fetch(`https://places.googleapis.com/v1/places/${GOOGLE_PLACE_ID}?languageCode=es`, {
      cache: "no-store", signal: AbortSignal.timeout(6000),
      headers: { "X-Goog-Api-Key": clave, "X-Goog-FieldMask": "reviews" },
    });
    if (!r.ok) { console.error("Google no devolvió las reseñas:", r.status, (await r.text()).slice(0, 300)); return nada(); }
    const { reviews = [] } = (await r.json()) as Google;
    const resenas: Resena[] = reviews.map((x) => ({
      autor: x.authorAttribution?.displayName ?? "", perfil: segura(x.authorAttribution?.uri), foto: segura(x.authorAttribution?.photoUri),
      estrellas: Math.round(x.rating ?? 0), cuando: x.relativePublishTimeDescription ?? "",
      texto: x.originalText?.text ?? x.text?.text ?? "", enlace: segura(x.googleMapsUri),
    })).filter((x) => x.autor && x.texto);
    return Response.json({ resenas }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("Reseñas de Google:", e);
    return nada();
  }
}
