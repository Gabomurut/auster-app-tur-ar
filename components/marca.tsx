export function Marca({ alto = 46 }: { alto?: number }) {
  return (
    <span className="marca">
      <img src="/isotipo.png" alt="" width={alto} height={alto} />
      <span>Auster <b>Viajes</b></span>
    </span>
  );
}
