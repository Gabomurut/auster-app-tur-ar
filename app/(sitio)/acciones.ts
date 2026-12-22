"use server";
import { and, eq, gte } from "drizzle-orm";
import type { Estado } from "@/components/formulario";
import { db } from "@/lib/db";
import { consultas, tours } from "@/lib/esquema";
import { origen } from "@/lib/sesion";
import { sitio } from "@/lib/sitio";

export async function enviarConsulta(_: Estado, datos: FormData): Promise<Estado> {
  const t = (k: string, max: number) => String(datos.get(k) ?? "").trim().slice(0, max);
  const recibida = { ok: "Recibimos tu consulta. Te respondemos por email o WhatsApp." };
  if (t("sitio_web", 10)) return recibida; // casilla trampa: solo la completan los bots

  const c = { nombre: t("nombre", 120), email: t("email", 160), telefono: t("telefono", 40), viajeros: t("viajeros", 60), fecha: t("fecha", 60), mensaje: t("mensaje", 3000) };
  if (!c.nombre) return { error: "Escribí tu nombre." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) return { error: "Revisá el email: parece incompleto." };

  const quien = await origen();
  const recientes = await db.$count(consultas, and(eq(consultas.origen, quien), gte(consultas.creada, new Date(Date.now() - 3600_000))));
  if (recientes >= 6) return { error: "Ya recibimos varias consultas tuyas. Escribinos por WhatsApp y seguimos por ahí." };

  const id = Number(datos.get("tourId"));
  const tour = Number.isInteger(id) && id > 0 && id < 2 ** 31
    ? (await db.select({ id: tours.id, titulo: tours.titulo }).from(tours).where(eq(tours.id, id)))[0] : undefined;
  await db.insert(consultas).values({ ...c, tourId: tour?.id, tourTitulo: tour?.titulo ?? "", origen: quien });
  await avisar(c, tour?.titulo);
  return recibida;
}

async function avisar(c: Record<string, string>, tour?: string) {
  const { RESEND_API_KEY, AVISOS_DESDE, AVISOS_PARA } = process.env;
  if (!RESEND_API_KEY || !AVISOS_DESDE || !AVISOS_PARA) return;
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(5000),
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: AVISOS_DESDE, to: AVISOS_PARA.split(",").map((x) => x.trim()), reply_to: c.email,
        subject: `Consulta de ${c.nombre.replace(/\s+/g, " ")}${tour ? `: ${tour}` : ""}`,
        text: `Viaje: ${tour ?? "Consulta general"}\nNombre: ${c.nombre}\nEmail: ${c.email}\nTeléfono: ${c.telefono}\nViajeros: ${c.viajeros}\nCuándo: ${c.fecha}\n\n${c.mensaje}\n\n${sitio.url}/admin/consultas`,
      }),
    });
    if (!r.ok) console.error("Aviso por email rechazado:", r.status);
  } catch (e) {
    console.error("No se pudo enviar el aviso por email:", e); // la consulta ya quedó guardada
  }
}
