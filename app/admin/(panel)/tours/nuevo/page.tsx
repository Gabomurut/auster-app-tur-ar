import { CargaViaje } from "@/components/carga-viaje";
import { exigirSesion } from "@/lib/sesion";

export const maxDuration = 60; // leer una placa puede demorar

export default async function Nuevo() {
  await exigirSesion();
  return <div className="caja panel"><div className="titular"><h1>Cargar viaje</h1></div><CargaViaje lector={!!process.env.ANTHROPIC_API_KEY} /></div>;
}
