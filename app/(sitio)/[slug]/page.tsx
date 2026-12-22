import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Ficha } from "@/components/ficha";
import { leerAjustes, tourPorSlug } from "@/lib/consultas-db";
import { foto } from "@/lib/util";

export const revalidate = 3600;
export const generateStaticParams = () => [];
const buscar = cache(tourPorSlug);
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const t = await buscar((await params).slug);
  if (!t) return {};
  return {
    title: t.titulo, description: t.resumen || t.descripcion.slice(0, 155), alternates: { canonical: `/${t.slug}` },
    openGraph: { title: t.titulo, description: t.resumen, images: t.portada ? [foto(t.portada, 1200, 630)] : undefined },
  };
}

export default async function Pagina({ params }: P) {
  const t = await buscar((await params).slug);
  if (!t) notFound();
  return <Ficha tour={t} cotizacion={(await leerAjustes()).cotizacion} />;
}
