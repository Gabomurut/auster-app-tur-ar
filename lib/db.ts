import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as esquema from "./esquema";

const global_ = globalThis as unknown as { pool?: Pool };
const pool = (global_.pool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 4, idleTimeoutMillis: 10_000 }));

export const db = drizzle({ client: pool, schema: esquema, casing: "snake_case" });
