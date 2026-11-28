import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations use the direct (unpooled) connection when one is provided — Neon on Vercel sets
// DATABASE_URL_UNPOOLED. `prisma generate` needs no database, so a missing URL must not throw:
// the storefront/admin Vercel builds run this package's postinstall without database secrets.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
});
