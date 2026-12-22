import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "auster_sesion";
const DURACION = 60 * 60 * 24 * 7;

function clave() {
  const { AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!AUTH_SECRET || AUTH_SECRET.length < 32 || !ADMIN_EMAIL || !ADMIN_PASSWORD) return null;
  // Al cambiar la clave del panel se cierran las sesiones abiertas
  return `${AUTH_SECRET}:${ADMIN_EMAIL}:${ADMIN_PASSWORD}`;
}
const hash = (t: string) => createHash("sha256").update(t).digest();
const iguales = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));
const firmar = (t: string, k: string) => createHmac("sha256", k).update(t).digest("hex");

export const configurado = () => clave() !== null;

export function credencialesValidas(email: string, password: string) {
  if (!clave()) return false;
  const a = iguales(email.trim().toLowerCase(), process.env.ADMIN_EMAIL!.trim().toLowerCase());
  const b = iguales(password, process.env.ADMIN_PASSWORD!);
  return a && b;
}

export async function abrirSesion() {
  const vence = String(Math.floor(Date.now() / 1000) + DURACION);
  (await cookies()).set(COOKIE, `${vence}.${firmar(vence, clave()!)}`, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: DURACION,
  });
}
export const cerrarSesion = async () => void (await cookies()).delete(COOKIE);

export async function haySesion() {
  const k = clave();
  const [vence, firma] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!(k && vence && firma && iguales(firma, firmar(vence, k)) && Number(vence) > Date.now() / 1000);
}

/** Va al principio de cada página y cada acción del panel. */
export async function exigirSesion() {
  if (!(await haySesion())) redirect("/admin/login");
}

/** Identificador anónimo del visitante, para limitar abusos sin guardar la IP. */
export async function origen() {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  return createHmac("sha256", process.env.AUTH_SECRET ?? "").update(ip).digest("hex").slice(0, 24);
}
