import { z } from "zod";

const envSchema = z.object({
  GITHUB_CLIENT_ID: z.string({
    required_error: "GITHUB_CLIENT_ID is required for GitHub OAuth.",
  }),
  GITHUB_CLIENT_SECRET: z.string({
    required_error: "GITHUB_CLIENT_SECRET is required for GitHub OAuth.",
  }),
  BETTER_AUTH_SECRET: z.string().optional(),
  BETTER_AUTH_URL: z.string().url().default("http://localhost:3000"),
  APP_URL: z.string().url().optional(),
  DATABASE_URL: z.string().default("file:local.db"),
  DATABASE_AUTH_TOKEN: z.string().optional(),
  QA_TEST_MODE: z.string().optional(),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(): Env {
  const result = envSchema.safeParse(Bun.env);

  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    const formattedErrors = Object.entries(errors)
      .map(([field, msgs]) => `  - ${field}: ${msgs?.join(", ")}`)
      .join("\n");

    throw new Error(
      `[env] Configuration validation failed:\n${formattedErrors}\n` +
        `Please check your .env.development or .env.production file.`,
    );
  }

  return result.data;
}

export const env = loadEnv();
