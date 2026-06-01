import type { Config } from "drizzle-kit";

export default {
  schema: "./src/schema.ts",
  out: "./migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: Bun.env.DATABASE_URL || "file:local.db",
  },
} satisfies Config;
