import Link from "next/link";
import type { Tour } from "@/lib/esquema";
import { disponibilidad, enPesos, precio } from "@/lib/util";
import { Foto } from "./foto";

export function Tarjeta({ tour, grande, cotizacion }: { tour: Tour; grande?: boolean; cotizacion: number | null }) {
  const p = precio(tour.precio, tour.moneda);
  const lugares = disponibilidad(tour.cupos);
  const pesos = enPesos(tour, cotizacion);
  return (
    <Link href={`/${tour.slug}`} className={grande ? "tarjeta grande" : "tarjeta"}>
      <div className="tarjeta-foto">
        <Foto url={tour.portada} alt="" ancho={grande ? 1200 : 800} alto={grande ? 750 : 560}
          sizes={grande ? "(max-width: 800px) 100vw, 60vw" : "(max-width: 800px) 100vw, 33vw"} sustituto={tour.regiones[0]} />
        {lugares && <span className="lugares">{lugares}</span>}
      </div>
      <div className="tarjeta-texto">
        <h3>{tour.titulo}</h3>
        {tour.resumen && <p>{tour.resumen}</p>}
        <dl>
          {tour.fechaTexto && <div><dt>Salida</dt><dd>{tour.fechaTexto}</dd></div>}
          {tour.duracion && <div><dt>Duración</dt><dd>{tour.duracion}</dd></div>}
          <div className="tarjeta-precio"><dt>{p ? "Desde" : "Precio"}</dt><dd>{p ?? "A consultar"}</dd></div>
        </dl>
        {p && tour.precioNota && tour.precioNota !== "por persona" && <p className="pesos">{tour.precioNota.charAt(0).toUpperCase() + tour.precioNota.slice(1)}</p>}
        {pesos && <p className="pesos">{pesos}</p>}
      </div>
    </Link>
  );
}
