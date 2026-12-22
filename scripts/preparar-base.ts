// Crea o actualiza las tablas y, si la base está vacía, carga el contenido inicial.
// Se puede correr las veces que haga falta: nunca pisa lo cargado desde el panel.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { ajustes, banners, tours } from "../lib/esquema";
import { ajustesIniciales, bannerInicial, toursIniciales } from "./contenido-inicial";

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL. Conectá una base Postgres antes de publicar.");
  const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
  const db = drizzle({ client: pool, casing: "snake_case" });
  await migrate(db, { migrationsFolder: "./migraciones" });
  if ((await db.$count(tours)) === 0 && (await db.$count(banners)) === 0) {
    await db.insert(tours).values(toursIniciales);
    await db.insert(banners).values(bannerInicial);
    console.log(`Contenido inicial: ${toursIniciales.length} viajes en borrador y 1 portada.`);
  }
  await db.insert(ajustes).values({ id: 1, datos: ajustesIniciales }).onConflictDoNothing();
  await pool.end();
  console.log("Base lista.");
}
main().catch((e) => { console.error(e); process.exit(1); });
