import Link from "next/link";
import { FormTour } from "@/components/form-tour";
import { tourDelPanel } from "@/lib/tour-panel";
export default async function Editar({ params }: { params: Promise<{ id: string }> }) {
  const t = await tourDelPanel(params);
  return <div className="caja panel"><div className="titular"><h1>{t.titulo}</h1><Link href={`/admin/vista/${t.id}`} target="_blank">Vista previa de lo guardado</Link></div><FormTour key={t.id} t={t} /></div>;
}
