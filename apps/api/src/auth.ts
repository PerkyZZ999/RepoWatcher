import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@repowatcher/db";
import { env } from "./env";

/**
 * Build the list of trusted origins from environment config.
 * Always include the API server itself and the Vite dev server.
 * In production, also trust the configured app URL (e.g. https://repowatcher.xyz).
 */
export function buildTrustedOrigins(): string[] {
  const origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:3000",
  ];
  const appUrl = env.APP_URL;
  if (appUrl && !origins.includes(appUrl)) {
    origins.push(appUrl);
  }
  return origins;
}

export const auth = betterAuth({
  // Configure the Drizzle SQLite database adapter
  database: drizzleAdapter(db, {
    provider: "sqlite",
  }),

  // Base URL for session redirects and callbacks
  baseURL: env.BETTER_AUTH_URL,

  // Trusted origins — includes localhost ports for dev and the production domain
  trustedOrigins: buildTrustedOrigins(),

  // Automatically encrypt sensitive OAuth tokens in the database
  account: {
    encryptOAuthTokens: true,
  },

  // Setup our secure GitHub OAuth provider
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
      // Request 'repo' scope to securely access repository lists and daily views/clones Traffic APIs
      scope: ["repo"],
    },
  },

  // Secure cookie session configurations
  advanced: {
    cookiePrefix: "repowatcher",
  },
});
