import { Elysia, t } from "elysia";
import { db, repoTrafficDaily } from "@repowatcher/db";
import { auth } from "./auth";

// 1. Initialize ElysiaJS server
const app = new Elysia()
  // Mount BetterAuth natively to standard web request handlers
  .mount(auth.handler)

  // Base Health Check endpoint with strict schema validation
  .get(
    "/health",
    () => ({
      status: "ok",
      timestamp: new Date().toISOString(),
      database: "connected",
    }),
    {
      response: t.Object({
        status: t.String(),
        timestamp: t.String(),
        database: t.String(),
      }),
    },
  )

  // Dummy analytics route to verify DB connection works from API
  .get(
    "/ping-db",
    async () => {
      // Query the daily analytics count
      const rows = await db.select().from(repoTrafficDaily).limit(1);
      return {
        status: "ok",
        db_rows_retrieved: rows.length,
      };
    },
    {
      response: t.Object({
        status: t.String(),
        db_rows_retrieved: t.Numeric(),
      }),
    },
  )

  // Start the server
  .listen(3000);

console.log(`🦊 Elysia API is running at http://${app.server?.hostname}:${app.server?.port}`);

// 2. Export type signature for client-side Elysia Eden Treaty autocompletion
export type App = typeof app;
