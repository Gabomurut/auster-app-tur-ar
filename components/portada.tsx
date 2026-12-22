"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Banner } from "@/lib/esquema";
import { Foto } from "./foto";

export function Portada({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  const [quieto, setQuieto] = useState(false);
  const varios = banners.length > 1;
  useEffect(() => {
    if (!varios || quieto || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setI((x) => (x + 1) % banners.length), 7000);
    return () => clearTimeout(t);
  }, [i, varios, quieto, banners.length]);

  return (
    <section className="portada" aria-label="Destacados">
      {banners.map((b, n) => {
        const Titulo = n === 0 ? "h1" : "h2";
        return (
          <div key={b.id} className="lamina" data-activa={n === i} inert={n !== i}>
            <Foto url={b.imagen} alt="" ancho={2000} alto={1125} prioridad={n === 0} />
            <div className="caja">
              <Titulo>{b.titulo}</Titulo>
              {b.bajada && <p>{b.bajada}</p>}
              {b.botonTexto && b.botonUrl && <Link className="boton" href={b.botonUrl}>{b.botonTexto}</Link>}
            </div>
          </div>
        );
      })}
      {varios && (
        <div className="puntos">
          {banners.map((b, n) => <button key={b.id} aria-label={`Ver destacado ${n + 1}: ${b.titulo}`} aria-current={n === i} onClick={() => { setI(n); setQuieto(true); }} />)}
          <button className="pausa" onClick={() => setQuieto(!quieto)}>{quieto ? "Reanudar" : "Pausar"}</button>
        </div>
      )}
    </section>
  );
}
