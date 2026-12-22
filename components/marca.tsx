/** Logo oficial. "clara" es la versión con texto blanco, para fondos oscuros. */
export function Marca({ alto = 56, clara }: { alto?: number; clara?: boolean }) {
  return <img className="marca" src={clara ? "/logo-blanco.png" : "/logo.png"} alt="Auster Tour & Travel" width={Math.round((alto * 720) / 235)} height={alto} />;
}
