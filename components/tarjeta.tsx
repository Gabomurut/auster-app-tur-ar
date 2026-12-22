import Link from "next/link";
import type { Tour } from "@/lib/esquema";
import { precio } from "@/lib/util";
import { Foto } from "./foto";

export function Tarjeta({ tour, grande }: { tour: Tour; grande?: boolean }) {
  const p = precio(tour.precio, tour.moneda);
  return (
    <Link href={`/${tour.slug}`} className={grande ? "tarjeta grande" : "tarjeta"}>
      <div className="tarjeta-foto">
        <Foto url={tour.portada} alt="" ancho={grande ? 1200 : 800} alto={grande ? 750 : 560}
          sizes={grande ? "(max-width: 800px) 100vw, 60vw" : "(max-width: 800px) 100vw, 33vw"} sustituto={tour.regiones[0]} />
      </div>
      <div className="tarjeta-texto">
        <h3>{tour.titulo}</h3>
        {tour.resumen && <p>{tour.resumen}</p>}
        <dl>
          {tour.fechaTexto && <div><dt>Salida</dt><dd>{tour.fechaTexto}</dd></div>}
          {tour.duracion && <div><dt>Duración</dt><dd>{tour.duracion}</dd></div>}
          <div className="tarjeta-precio"><dt>{p ? "Desde" : "Precio"}</dt><dd>{p ?? "A consultar"}</dd></div>
        </dl>
      </div>
    </Link>
  );
}
