"use client";
import { startTransition, useActionState } from "react";

export type Estado = { error?: string; ok?: string } | null;
export type Accion = (previo: Estado, datos: FormData) => Promise<Estado>;

/** Envía sin recargar y conserva lo escrito si algo falla. */
export function Formulario({ accion, children, botones, className, reemplazar }: {
  accion: Accion; children: React.ReactNode; botones: React.ReactNode; className?: string; reemplazar?: boolean;
}) {
  const [estado, enviar, enviando] = useActionState(accion, null);
  if (reemplazar && estado?.ok) return <p className="aviso ok" role="status">{estado.ok}</p>;
  return (
    <form className={className} onSubmit={(e) => {
      e.preventDefault();
      if (enviando) return;
      const datos = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
      startTransition(() => enviar(datos));
    }}>
      {children}
      <div className="form-pie">
        <fieldset disabled={enviando}>{botones}</fieldset>
        <span role="status" aria-live="polite">
          {enviando ? <span className="aviso">Enviando…</span>
            : estado?.error ? <span className="aviso error">{estado.error}</span>
            : estado?.ok ? <span className="aviso ok">{estado.ok}</span> : null}
        </span>
      </div>
    </form>
  );
}
