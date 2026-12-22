"use client";
import { useEffect, useRef, useState } from "react";
import type { Resena } from "@/app/api/resenas/route";

/** Carrusel con las reseñas en vivo de Google. Se piden recién cuando el visitante se acerca a la sección. */
export function Resenas({ url, cantidad }: { url: string; cantidad: string }) {
  const seccion = useRef<HTMLElement>(null);
  const pista = useRef<HTMLUListElement>(null);
  const [resenas, setResenas] = useState<Resena[] | null>(null);
  const [borde, setBorde] = useState({ inicio: true, fin: false });

  useEffect(() => {
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      fetch("/api/resenas").then((r) => r.json()).then((d) => setResenas(d.resenas ?? [])).catch(() => setResenas([]));
    }, { rootMargin: "300px" });
    if (seccion.current) o.observe(seccion.current);
    return () => o.disconnect();
  }, []);

  const medir = () => {
    const p = pista.current;
    if (p) setBorde({ inicio: p.scrollLeft < 8, fin: p.scrollLeft + p.clientWidth > p.scrollWidth - 8 });
  };
  useEffect(() => {
    medir();
    addEventListener("resize", medir);
    return () => removeEventListener("resize", medir);
  }, [resenas]);

  const mover = (d: number) => {
    const p = pista.current;
    const paso = (p?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0;
    p?.scrollBy({ left: d * (paso + 24), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  if (resenas?.length === 0) return null;
  return (
    <section ref={seccion} className="resenas" aria-labelledby="t-resenas">
      <div className="caja">
        <div className="titular">
          <h2 id="t-resenas">Lo que cuentan quienes ya viajaron</h2>
          <div className="flechas">
            <button type="button" onClick={() => mover(-1)} disabled={borde.inicio} aria-label="Reseñas anteriores">‹</button>
            <button type="button" onClick={() => mover(1)} disabled={borde.fin} aria-label="Reseñas siguientes">›</button>
          </div>
        </div>
        <ul ref={pista} onScroll={medir} tabIndex={0} aria-label="Reseñas de Google" aria-busy={!resenas}>
          {!resenas ? [0, 1, 2].map((i) => <li key={i} className="espera" aria-hidden="true" />) : resenas.map((r, i) => (
            <li key={i}>
              <div className="autor">
                {r.foto && <img src={r.foto} alt="" width={44} height={44} loading="lazy" referrerPolicy="no-referrer" />}
                <div>{r.perfil ? <a href={r.perfil} target="_blank" rel="noreferrer">{r.autor}</a> : <b>{r.autor}</b>}<small>{r.cuando}</small></div>
              </div>
              <p className="estrellas"><span className="oculto">{r.estrellas} de 5 estrellas</span><span aria-hidden="true">{"★".repeat(r.estrellas)}<i>{"★".repeat(Math.max(0, 5 - r.estrellas))}</i></span></p>
              <p className="texto">{r.texto}</p>
              {r.enlace && <a href={r.enlace} target="_blank" rel="noreferrer">Leer en Google Maps</a>}
            </li>
          ))}
        </ul>
        <p className="fuente"><span translate="no" className="gmaps">Google Maps</span> Reseñas ordenadas por relevancia. Google no las verifica. <a href={url} target="_blank" rel="noreferrer">Ver {cantidad ? `las ${cantidad} reseñas` : "todas"}</a></p>
      </div>
    </section>
  );
}
