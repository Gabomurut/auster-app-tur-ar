import Link from "next/link";
import { Ficha } from "@/components/ficha";
import { leerAjustes } from "@/lib/consultas-db";
import { tourDelPanel } from "@/lib/tour-panel";
export default async function Vista({ params }: { params: Promise<{ id: string }> }) {
  const t = await tourDelPanel(params);
  return <><div className="previa"><div className="caja">Vista previa. <Link href={`/admin/tours/${t.id}`}>Volver a editar</Link></div></div><Ficha tour={t} cotizacion={(await leerAjustes()).cotizacion} previa /></>;
}
