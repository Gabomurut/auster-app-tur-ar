"use server";
import { createHash } from "node:crypto";
import { and, asc, eq, gte, lt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Estado } from "@/components/formulario";
import { db } from "@/lib/db";
import { banners, consultas, intentos, tours, type Dia } from "@/lib/esquema";
import { abrirSesion, cerrarSesion, credencialesValidas, exigirSesion, origen } from "@/lib/sesion";
import { ESTADOS, REGIONES, TIPOS } from "@/lib/sitio";
import { slugify } from "@/lib/util";

const actualizarSitio = () => revalidatePath("/", "layout");
const texto = (d: FormData, k: string, max = 300) => String(d.get(k) ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const lineas = (d: FormData, k: string) => texto(d, k, 6000).split("\n").map((x) => x.replace(/^[-•*]\s*/, "").trim()).filter(Boolean);
const numero = (d: FormData, k: string) => { const n = Number(d.get(k)); return Number.isInteger(n) && n > 0 && n < 2 ** 31 ? n : null; };
const esWeb = (u: string) => { try { return ["https:", "http:"].includes(new URL(u).protocol); } catch { return false; } };
const imagenes = (d: FormData, k: string) => d.getAll(k).map(String).filter((u) => u.startsWith("https://") && esWeb(u)).slice(0, 40);

/* ---- Ingreso ---- */
export async function ingresar(_: Estado, d: FormData): Promise<Estado> {
  const quien = await origen();
  const desde = new Date(Date.now() - 15 * 60_000);
  if ((await db.$count(intentos, and(eq(intentos.origen, quien), gte(intentos.cuando, desde)))) >= 8)
    return { error: "Demasiados intentos. Esperá 15 minutos y probá de nuevo." };
  if (!credencialesValidas(String(d.get("email") ?? ""), String(d.get("password") ?? ""))) {
    await db.insert(intentos).values({ origen: quien });
    return { error: "El email o la contraseña no coinciden." };
  }
  await db.delete(intentos).where(lt(intentos.cuando, desde));
  await abrirSesion();
  redirect("/admin");
}
export async function salir() { await cerrarSesion(); redirect("/admin/login"); }

/* ---- Fotos: permiso de un solo uso para subir directo a Cloudinary ---- */
export async function permisoDeSubida() {
  await exigirSesion();
  const { CLOUDINARY_CLOUD_NAME: nube, CLOUDINARY_API_KEY: api_key, CLOUDINARY_API_SECRET: secreto } = process.env;
  if (!nube || !api_key || !secreto) return { error: "Falta configurar Cloudinary en Vercel." } as const;
  const timestamp = String(Math.floor(Date.now() / 1000));
  const folder = "auster-viajes";
  const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secreto}`).digest("hex");
  return { url: `https://api.cloudinary.com/v1_1/${nube}/image/upload`, campos: { api_key, timestamp, folder, signature } } as const;
}

/* ---- Viajes ---- */
const RESERVADAS = ["admin", "viajes", "contacto", "api", "sitemap-xml", "robots-txt"];

async function slugLibre(base: string, propio: number | null) {
  const b = base || "viaje";
  for (let n = 1; ; n++) {
    const s = n === 1 ? b : `${b}-${n}`;
    if (RESERVADAS.includes(s)) continue;
    const [otro] = await db.select({ id: tours.id }).from(tours).where(eq(tours.slug, s));
    if (!otro || otro.id === propio) return s;
  }
}

export async function guardarTour(_: Estado, d: FormData): Promise<Estado> {
  await exigirSesion();
  const id = numero(d, "id");
  const titulo = texto(d, "titulo", 160);
  if (!titulo) return { error: "Falta el título del viaje." };
  const crudo = texto(d, "precio", 20).replace(/[.\s$]/g, "");
  if (crudo && !/^\d{1,9}$/.test(crudo)) return { error: "El precio va en números enteros, sin centavos. Ejemplo: 1890." };
  const itinerarioUrl = texto(d, "itinerarioUrl", 600);
  if (itinerarioUrl && !esWeb(itinerarioUrl)) return { error: "El enlace al itinerario tiene que empezar con https://" };
  const mostrarHasta = texto(d, "mostrarHasta", 10);
  const dias = d.getAll("diaTitulo").map((t, i): Dia => ({ titulo: String(t).trim().slice(0, 160), detalle: String(d.getAll("diaDetalle")[i] ?? "").trim().slice(0, 3000) }));

  const valores = {
    titulo, slug: await slugLibre(slugify(texto(d, "slug") || titulo), id),
    resumen: texto(d, "resumen", 240), descripcion: texto(d, "descripcion", 12000),
    regiones: REGIONES.filter((r) => d.getAll("regiones").includes(r)), tipos: TIPOS.filter((t) => d.getAll("tipos").includes(t)),
    fechaTexto: texto(d, "fechaTexto", 120), duracion: texto(d, "duracion", 80),
    precio: crudo ? Number(crudo) : null, moneda: d.get("moneda") === "ARS" ? "ARS" : "USD",
    incluye: lineas(d, "incluye"), noIncluye: lineas(d, "noIncluye"),
    itinerario: dias.filter((x) => x.titulo || x.detalle), itinerarioUrl,
    portada: imagenes(d, "portada")[0] ?? "", galeria: imagenes(d, "galeria"),
    destacado: d.get("destacado") === "1", publicado: d.get("publicado") === "1",
    mostrarHasta: /^\d{4}-\d{2}-\d{2}$/.test(mostrarHasta) ? mostrarHasta : null, actualizado: new Date(),
  };
  if (id) {
    const r = await db.update(tours).set(valores).where(eq(tours.id, id)).returning({ id: tours.id });
    if (!r.length) return { error: "Este viaje fue eliminado. Volvé a la lista." };
    actualizarSitio();
    return { ok: valores.publicado ? "Guardado y publicado." : "Guardado como borrador." };
  }
  const [nuevo] = await db.insert(tours).values(valores).returning({ id: tours.id });
  actualizarSitio();
  redirect(`/admin/tours/${nuevo.id}`);
}

export async function alternarTour(d: FormData) {
  await exigirSesion();
  const id = numero(d, "id"); if (!id) return;
  await db.update(tours).set({ publicado: d.get("publicado") === "1", actualizado: new Date() }).where(eq(tours.id, id));
  actualizarSitio();
}
export async function duplicarTour(d: FormData) {
  await exigirSesion();
  const id = numero(d, "id"); if (!id) return;
  const [t] = await db.select().from(tours).where(eq(tours.id, id)); if (!t) return;
  const { id: _i, creado: _c, actualizado: _a, ...resto } = t;
  const titulo = `${t.titulo} (copia)`;
  const [n] = await db.insert(tours).values({ ...resto, titulo, slug: await slugLibre(slugify(titulo), null), publicado: false, destacado: false, mostrarHasta: null }).returning({ id: tours.id });
  redirect(`/admin/tours/${n.id}`);
}
export async function eliminarTour(d: FormData) {
  await exigirSesion();
  const id = numero(d, "id"); if (!id) return;
  await db.delete(tours).where(eq(tours.id, id));
  actualizarSitio();
}

/* ---- Portada ---- */
export async function guardarBanner(_: Estado, d: FormData): Promise<Estado> {
  await exigirSesion();
  const id = numero(d, "id");
  const v = { titulo: texto(d, "titulo", 120), bajada: texto(d, "bajada", 240), botonTexto: texto(d, "botonTexto", 40), botonUrl: texto(d, "botonUrl", 600), imagen: imagenes(d, "imagen")[0] ?? "", activo: d.get("activo") === "1" };
  if (!v.titulo) return { error: "Falta el título." };
  if (v.botonUrl && !/^\/(?!\/)/.test(v.botonUrl) && !esWeb(v.botonUrl)) return { error: "El destino del botón empieza con / (página del sitio) o con https://" };
  if (id) await db.update(banners).set(v).where(eq(banners.id, id));
  else await db.insert(banners).values({ ...v, orden: await db.$count(banners) });
  actualizarSitio();
  if (!id) redirect("/admin/portada");
  return { ok: "Guardado." };
}
export async function subirBanner(d: FormData) {
  await exigirSesion();
  const ids = (await db.select({ id: banners.id }).from(banners).orderBy(asc(banners.orden), asc(banners.id))).map((b) => b.id);
  const i = ids.indexOf(numero(d, "id") ?? -1); if (i < 1) return;
  [ids[i - 1], ids[i]] = [ids[i], ids[i - 1]];
  await db.transaction(async (t) => { for (const [orden, id] of ids.entries()) await t.update(banners).set({ orden }).where(eq(banners.id, id)); });
  actualizarSitio();
}
export async function eliminarBanner(d: FormData) {
  await exigirSesion();
  const id = numero(d, "id"); if (!id) return;
  await db.delete(banners).where(eq(banners.id, id));
  actualizarSitio();
}

/* ---- Consultas ---- */
export async function cambiarEstado(d: FormData) {
  await exigirSesion();
  const id = numero(d, "id"), estado = String(d.get("estado"));
  if (!id || !Object.hasOwn(ESTADOS, estado)) return;
  await db.update(consultas).set({ estado }).where(eq(consultas.id, id));
  revalidatePath("/admin", "layout");
}
export async function eliminarConsulta(d: FormData) {
  await exigirSesion();
  const id = numero(d, "id"); if (!id) return;
  await db.delete(consultas).where(eq(consultas.id, id));
  revalidatePath("/admin", "layout");
}
