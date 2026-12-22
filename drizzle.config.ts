import { defineConfig } from "drizzle-kit";
export default defineConfig({ dialect: "postgresql", schema: "./lib/esquema.ts", out: "./migraciones", casing: "snake_case" });
