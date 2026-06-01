import { createAuthClient } from "better-auth/react";
import type { auth } from "@repowatcher/api";

/**
 * Better Auth client instance for the React frontend.
 *
 * baseURL points to the Elysia API server. In development the Vite proxy
 * forwards all /api requests to localhost:3000, but for the auth client we
 * need the direct server URL so it can handle social redirects correctly.
 */
export const authClient = createAuthClient<typeof auth>({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000",
});
