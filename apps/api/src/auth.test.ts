import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { buildTrustedOrigins } from "./auth";
import { loadEnv } from "./env";

describe("env validation and auth helpers", () => {
  let originalEnv: Record<string, string | undefined>;

  beforeEach(() => {
    // Back up relevant env vars
    originalEnv = {
      GITHUB_CLIENT_ID: Bun.env.GITHUB_CLIENT_ID,
      GITHUB_CLIENT_SECRET: Bun.env.GITHUB_CLIENT_SECRET,
      APP_URL: Bun.env.APP_URL,
    };
  });

  afterEach(() => {
    // Restore relevant env vars
    Bun.env.GITHUB_CLIENT_ID = originalEnv.GITHUB_CLIENT_ID;
    Bun.env.GITHUB_CLIENT_SECRET = originalEnv.GITHUB_CLIENT_SECRET;
    Bun.env.APP_URL = originalEnv.APP_URL;
  });

  describe("loadEnv Zod schema validation", () => {
    test("should successfully parse valid config", () => {
      Bun.env.GITHUB_CLIENT_ID = "client-id-123";
      Bun.env.GITHUB_CLIENT_SECRET = "client-secret-456";
      Bun.env.APP_URL = "https://repowatcher.xyz";

      const parsed = loadEnv();
      expect(parsed.GITHUB_CLIENT_ID).toBe("client-id-123");
      expect(parsed.GITHUB_CLIENT_SECRET).toBe("client-secret-456");
      expect(parsed.APP_URL).toBe("https://repowatcher.xyz");
    });

    test("should throw Zod validation error when GITHUB_CLIENT_ID is missing", () => {
      delete Bun.env.GITHUB_CLIENT_ID;
      Bun.env.GITHUB_CLIENT_SECRET = "client-secret-456";

      expect(() => loadEnv()).toThrow("GITHUB_CLIENT_ID");
    });

    test("should throw Zod validation error when GITHUB_CLIENT_SECRET is missing", () => {
      Bun.env.GITHUB_CLIENT_ID = "client-id-123";
      delete Bun.env.GITHUB_CLIENT_SECRET;

      expect(() => loadEnv()).toThrow("GITHUB_CLIENT_SECRET");
    });
  });

  describe("buildTrustedOrigins", () => {
    test("should include default localhost origins", () => {
      delete Bun.env.APP_URL;
      const origins = buildTrustedOrigins();
      expect(origins).toContain("http://localhost:5173");
      expect(origins).toContain("http://localhost:3000");
    });
  });
});
