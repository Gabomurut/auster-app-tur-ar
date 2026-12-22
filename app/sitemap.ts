import type { MetadataRoute } from "next";
import { toursVisibles } from "@/lib/consultas-db";
import { sitio } from "@/lib/sitio";
export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [...["", "/viajes", "/contacto"].map((r) => ({ url: sitio.url + r })), ...(await toursVisibles()).map((t) => ({ url: `${sitio.url}/${t.slug}`, lastModified: t.actualizado }))];
}
