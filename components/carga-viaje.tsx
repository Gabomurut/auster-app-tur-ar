"use client";
import { useEffect, useId, useRef, useState } from "react";
import { buscarFotos, leerPlaca } from "@/app/admin/acciones";
import type { Tour } from "@/lib/esquema";
import type { Sugerida } from "@/lib/fotos-banco";
import { FormTour } from "./form-tour";

/** Achica la placa antes de enviarla: alcanza para leerla y sube rápido desde el celular. */
async function achicar(archivo: File) {
  const img = await createImageBitmap(archivo).catch(() => { throw new Error("No se pudo abrir la imagen. Guardala como JPG o PNG y probá de nuevo."); });
  const e = Math.min(1, 2000 / Math.max(img.width, img.height));
  const c = document.createElement("canvas");
  c.width = Math.round(img.width * e); c.height = Math.round(img.height * e);
  const x = c.getContext("2d")!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  const b = await new Promise<Blob | null>((ok) => c.toBlob(ok, "image/jpeg", 0.88));
  if (!b) throw new Error("No se pudo preparar la imagen. Probá con otra.");
  return b;
}

export function CargaViaje({ lector }: { lector: boolean }) {
  const id = useId();
  const zona = useRef<HTMLDivElement>(null);
  const [leyendo, setLeyendo] = useState("");
  const [error, setError] = useState("");
  const [placa, setPlaca] = useState("");
  const [leida, setLeida] = useState<{ datos: Partial<Tour>; dudas: string[]; fotos: Sugerida[]; cuantas: number; sinFotos: string; n: number } | null>(null);
  useEffect(() => () => { if (placa) URL.revokeObjectURL(placa); }, [placa]);

  async function leer(archivo: File) {
    const titulo = zona.current?.querySelector<HTMLInputElement>('input[name="titulo"]')?.value.trim();
    if (titulo && !confirm("Los datos de la placa reemplazan lo que ya cargaste en el formulario. ¿Seguimos?")) return;
    setLeyendo("Leyendo la placa. Puede tardar hasta un minuto…"); setError("");
    try {
      const d = new FormData();
      const chica = await achicar(archivo);
      d.append("placa", chica, "placa.jpg");
      const r = await leerPlaca(d);
      if ("error" in r) throw new Error(r.error);
      setPlaca(URL.createObjectURL(chica));
      setLeyendo("Datos listos. Buscando fotos del destino…");
      const f = await buscarFotos(`${r.datos.titulo}. ${r.datos.resumen}`, r.busquedas).catch(() => ({ error: "No se pudieron buscar las fotos. Subilas a mano." }));
      const fotos = "error" in f ? [] : f.fotos, cuantas = "error" in f ? 0 : f.elegidas;
      const [portada = "", ...galeria] = fotos.slice(0, cuantas).map((x) => x.url);
      const sinFotos = "error" in f ? f.error : cuantas ? "" : "No se eligió ninguna foto. En la sección Fotos podés usar una de las sugeridas o subir la tuya.";
      setLeida({ datos: { ...r.datos, portada, galeria }, dudas: r.dudas, fotos, cuantas, sinFotos, n: Date.now() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo leer la placa. Probá de nuevo.");
    } finally { setLeyendo(""); }
  }

  return (
    <>
      <section className="lector">
        <div>
          <h2><label htmlFor={id}>Cargar desde una placa</label></h2>
          {lector ? <>
            <p className="ayuda">Subí el flyer y se completan los datos y las fotos. Nada se publica hasta que lo revises.</p>
            <input id={id} type="file" accept="image/*" disabled={!!leyendo} onChange={(e) => { const a = e.target.files?.[0]; e.target.value = ""; if (a) leer(a); }} />
          </> : <p className="ayuda">Para activarlo, cargá <b>ANTHROPIC_API_KEY</b> en Vercel y volvé a publicar. Mientras tanto podés completar el formulario a mano.</p>}
          <div role="status">
            {leyendo && <p className="aviso">{leyendo}</p>}
            {!leyendo && error && <p className="aviso error">{error}</p>}
            {!leyendo && !error && leida && <>
              <p className="aviso ok">Formulario completo. Compará precios y fechas con la placa{leida.cuantas ? ", y mirá que las fotos sean del destino" : ""}.</p>
              {leida.sinFotos && <p className="aviso error">{leida.sinFotos}</p>}
              {leida.fotos.length > 0 && <p className="ayuda">Fotos de <a href="https://unsplash.com/?utm_source=auster_viajes&utm_medium=referral" target="_blank" rel="noreferrer">Unsplash</a>. Son ilustrativas, no del hotel. En la sección Fotos podés cambiarlas.</p>}
              {leida.dudas.length > 0 && <><p><b>Para revisar:</b></p><ul>{leida.dudas.map((x) => <li key={x}>{x}</li>)}</ul></>}
            </>}
          </div>
        </div>
        {placa && <a href={placa} target="_blank" rel="noreferrer"><img src={placa} alt="Placa cargada. Abrir en grande" /></a>}
      </section>
      <div ref={zona}><FormTour key={leida?.n ?? 0} datos={leida?.datos} sugeridas={leida?.fotos} /></div>
    </>
  );
}
