"use client";
import { useEffect, useId, useRef, useState } from "react";
import { leerPlaca } from "@/app/admin/acciones";
import type { DatosPlaca } from "@/lib/placa";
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
  const [leyendo, setLeyendo] = useState(false);
  const [error, setError] = useState("");
  const [placa, setPlaca] = useState("");
  const [leida, setLeida] = useState<{ datos: DatosPlaca; dudas: string[]; n: number } | null>(null);
  useEffect(() => () => { if (placa) URL.revokeObjectURL(placa); }, [placa]);

  async function leer(archivo: File) {
    const titulo = zona.current?.querySelector<HTMLInputElement>('input[name="titulo"]')?.value.trim();
    if (titulo && !confirm("Los datos de la placa reemplazan lo que ya cargaste en el formulario. ¿Seguimos?")) return;
    setLeyendo(true); setError("");
    try {
      const d = new FormData();
      const chica = await achicar(archivo);
      d.append("placa", chica, "placa.jpg");
      const r = await leerPlaca(d);
      if ("error" in r) throw new Error(r.error);
      setPlaca(URL.createObjectURL(chica));
      setLeida({ ...r, n: Date.now() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo leer la placa. Probá de nuevo.");
    } finally { setLeyendo(false); }
  }

  return (
    <>
      <section className="lector">
        <div>
          <h2><label htmlFor={id}>Cargar desde una placa</label></h2>
          {lector ? <>
            <p className="ayuda">Subí el flyer y se completa el formulario. Nada se publica hasta que lo revises.</p>
            <input id={id} type="file" accept="image/*" disabled={leyendo} onChange={(e) => { const a = e.target.files?.[0]; e.target.value = ""; if (a) leer(a); }} />
          </> : <p className="ayuda">Para activarlo, cargá <b>ANTHROPIC_API_KEY</b> en Vercel y volvé a publicar. Mientras tanto podés completar el formulario a mano.</p>}
          <div role="status">
            {leyendo && <p className="aviso">Leyendo la placa. Puede tardar hasta un minuto…</p>}
            {!leyendo && error && <p className="aviso error">{error}</p>}
            {!leyendo && !error && leida && <>
              <p className="aviso ok">Formulario completo. Compará precios y fechas con la placa y agregá la foto principal.</p>
              {leida.dudas.length > 0 && <><p><b>Para revisar:</b></p><ul>{leida.dudas.map((x) => <li key={x}>{x}</li>)}</ul></>}
            </>}
          </div>
        </div>
        {placa && <a href={placa} target="_blank" rel="noreferrer"><img src={placa} alt="Placa cargada. Abrir en grande" /></a>}
      </section>
      <div ref={zona}><FormTour key={leida?.n ?? 0} datos={leida?.datos} /></div>
    </>
  );
}
