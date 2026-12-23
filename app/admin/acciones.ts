"use server";
import { createHash } from "node:crypto";
import { and, asc, eq, gte, lt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import type { Estado } from "@/components/formulario";
import { db } from "@/lib/db";
import { ajustes, banners, consultas, intentos, tours, type Ajustes, type Dia, type Opcion } from "@/lib/esquema";
import { avisarUso, buscarEnBanco, type Fotos } from "@/lib/fotos-banco";
import { leerImagen, type Lectura } from "@/lib/placa";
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

/* ---- Lector de placas ---- */
export async function leerPlaca(d: FormData): Promise<Lectura> {
  await exigirSesion();
  const f = d.get("placa");
  if (!(f instanceof File) || f.type !== "image/jpeg" || !f.size || f.size > 4 * 1024 * 1024) return { error: "No se pudo recibir la imagen. Probá con otra." };
  return leerImagen(f.type, Buffer.from(await f.arrayBuffer()).toString("base64"));
}

export async function buscarFotos(destino: string, busquedas: string[]): Promise<Fotos> {
  await exigirSesion();
  const q = (Array.isArray(busquedas) ? busquedas : []).map((b) => String(b).trim().slice(0, 80)).filter(Boolean).slice(0, 3);
  if (!q.length) return { error: "No hay datos del destino para buscar fotos. Subilas a mano." };
  return buscarEnBanco(String(destino).slice(0, 300), q);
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
  const opciones: Opcion[] = [];
  for (const [i, n] of d.getAll("opNombre").entries()) {
    const nombre = String(n).trim().slice(0, 160), detalle = String(d.getAll("opDetalle")[i] ?? "").trim().slice(0, 200), p = String(d.getAll("opPrecio")[i] ?? "").replace(/[.\s$]/g, "");
    if (!nombre) { if (detalle || p) return { error: "A una de las opciones le falta el nombre." }; continue; }
    if (p && !/^\d{1,9}$/.test(p)) return { error: `Revisá el precio de "${nombre}": va en números enteros.` };
    opciones.push({ nombre, detalle, precio: p ? Number(p) : null });
  }
  const itinerarioUrl = texto(d, "itinerarioUrl", 600);
  if (itinerarioUrl && !esWeb(itinerarioUrl)) return { error: "El enlace al itinerario tiene que empezar con https://" };
  const fecha = (k: string) => { const f = texto(d, k, 10); return /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : null; };
  const cupos = texto(d, "cupos", 6);
  if (cupos && !/^\d{1,4}$/.test(cupos)) return { error: "Los lugares disponibles van en números enteros." };
  const dias = d.getAll("diaTitulo").map((t, i): Dia => ({ titulo: String(t).trim().slice(0, 160), detalle: String(d.getAll("diaDetalle")[i] ?? "").trim().slice(0, 3000) }));

  const valores = {
    titulo, slug: await slugLibre(slugify(texto(d, "slug") || titulo), id),
    resumen: texto(d, "resumen", 240), descripcion: texto(d, "descripcion", 12000),
    regiones: REGIONES.filter((r) => d.getAll("regiones").includes(r)), tipos: TIPOS.filter((t) => d.getAll("tipos").includes(t)),
    fechaTexto: texto(d, "fechaTexto", 120), duracion: texto(d, "duracion", 80),
    precio: crudo ? Number(crudo) : null, moneda: d.get("moneda") === "ARS" ? "ARS" : "USD", precioNota: texto(d, "precioNota", 90), opciones,
    incluye: lineas(d, "incluye"), noIncluye: lineas(d, "noIncluye"),
    itinerario: dias.filter((x) => x.titulo || x.detalle), itinerarioUrl,
    portada: imagenes(d, "portada")[0] ?? "", galeria: imagenes(d, "galeria"),
    destacado: d.get("destacado") === "1", publicado: d.get("publicado") === "1",
    mostrarHasta: fecha("mostrarHasta"), precioHasta: fecha("precioHasta"), cupos: cupos ? Number(cupos) : null, actualizado: new Date(),
  };
  const fotos = [valores.portada, ...valores.galeria].filter((u) => u.startsWith("https://images.unsplash.com/"));
  if (fotos.length) {
    const [antes] = id ? await db.select({ portada: tours.portada, galeria: tours.galeria }).from(tours).where(eq(tours.id, id)) : [];
    const nuevas = fotos.filter((u) => u !== antes?.portada && !antes?.galeria.includes(u));
    after(() => avisarUso(nuevas));
  }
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
  const [n] = await db.insert(tours).values({ ...resto, titulo, slug: await slugLibre(slugify(titulo), null), publicado: false, destacado: false, mostrarHasta: null, precioHasta: null, cupos: null }).returning({ id: tours.id });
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

/* ---- Contenido general ---- */
export async function guardarAjustes(_: Estado, d: FormData): Promise<Estado> {
  await exigirSesion();
  const crudo = texto(d, "cotizacion", 12).replace(/[.\s$]/g, "");
  if (crudo && !/^[1-9]\d{0,6}$/.test(crudo)) return { error: "La cotización va en pesos enteros. Ejemplo: 1450." };
  const url = texto(d, "resenasUrl", 600);
  if (url && !esWeb(url)) return { error: "El enlace a las reseñas tiene que empezar con https://" };
  const lista = <K extends string>(claves: readonly K[]) =>
    d.getAll(claves[0]).slice(0, 40).map((_x, i) => Object.fromEntries(claves.map((k) => [k, String(d.getAll(k)[i] ?? "").replace(/\r\n/g, "\n").trim().slice(0, 2000)])) as Record<K, string>);
  const datos: Ajustes = {
    cotizacion: crudo ? Number(crudo) : null,
    resenas: { url, puntaje: texto(d, "resenasPuntaje", 5), cantidad: texto(d, "resenasCantidad", 10) },
    cifras: lineas(d, "cifras").slice(0, 5),
    nosotros: { titulo: texto(d, "nosotrosTitulo", 120), texto: texto(d, "nosotrosTexto", 4000), foto: imagenes(d, "nosotrosFoto")[0] ?? "" },
    destinos: Object.fromEntries(REGIONES.map((r) => [r, imagenes(d, `destino:${r}`)[0] ?? ""]).filter(([, u]) => u)),
    testimonios: lista(["nombre", "viaje", "texto"] as const).filter((t) => t.nombre && t.texto),
    preguntas: lista(["pregunta", "respuesta"] as const).filter((q) => q.pregunta && q.respuesta),
  };
  await db.insert(ajustes).values({ id: 1, datos }).onConflictDoUpdate({ target: ajustes.id, set: { datos } });
  actualizarSitio();
  return { ok: "Guardado y publicado." };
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
