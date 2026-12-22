import "server-only";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "./db";
import { tours } from "./esquema";
import { exigirSesion } from "./sesion";

export async function tourDelPanel(params: Promise<{ id: string }>) {
  await exigirSesion();
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const [t] = await db.select().from(tours).where(eq(tours.id, Number(id)));
  if (!t) notFound();
  return t;
}
