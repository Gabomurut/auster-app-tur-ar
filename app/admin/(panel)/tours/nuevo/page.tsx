import { FormTour } from "@/components/form-tour";
import { exigirSesion } from "@/lib/sesion";
export default async function Nuevo() {
  await exigirSesion();
  return <div className="caja panel"><div className="titular"><h1>Cargar viaje</h1></div><FormTour /></div>;
}
