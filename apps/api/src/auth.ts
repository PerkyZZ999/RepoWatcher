import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@repowatcher/db";

export const auth = betterAuth({
  // Configure the Drizzle SQLite database adapter
  database: drizzleAdapter(db, {
    provider: "sqlite",
  }),

  // Base URL for session redirects and callbacks
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",

  // Trusted origins to allow cross-origin requests from front-end dev ports
  trustedOrigins: ["http://localhost:5173", "http://localhost:3000"],

  // Automatically encrypt sensitive OAuth tokens in the database
  account: {
    encryptOAuthTokens: true,
  },

  // Setup our secure GitHub OAuth provider
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID || "MOCK_CLIENT_ID",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "MOCK_CLIENT_SECRET",
      // Request 'repo' scope to securely access repository lists and daily views/clones Traffic APIs
      scope: ["repo"],
    },
  },

  // Secure cookie session configurations
  advanced: {
    cookiePrefix: "repowatcher",
  },
});
