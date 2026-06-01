import { sqliteTable, text, integer, unique } from "drizzle-orm/sqlite-core";

// 1. BetterAuth Core Schemas
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  token: text("token").notNull().unique(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  expiresAt: integer("expires_at"),
  password: text("password"),
  scope: text("scope"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" }),
});

// 2. RepoWatcher Analytics Time-Series Tables
export const repoTrafficDaily = sqliteTable(
  "repo_traffic_daily",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    repoId: text("repo_id").notNull(), // format: e.g. "owner/repo"
    date: text("date").notNull(), // format: "YYYY-MM-DD"
    views: integer("views").default(0).notNull(),
    clones: integer("clones").default(0).notNull(),
    stars: integer("stars").default(0).notNull(), // Track star growth count at that day
  },
  (table) => ({
    // Enforce 1 metric row per repository per day, ensuring conflict updates work seamlessly
    repoDateUnique: unique("repo_date_unique").on(table.repoId, table.date),
  }),
);

// Types
export type User = typeof user.$inferSelect;
export type Session = typeof session.$inferSelect;
export type Account = typeof account.$inferSelect;
export type Verification = typeof verification.$inferSelect;
export type RepoTrafficDaily = typeof repoTrafficDaily.$inferSelect;
