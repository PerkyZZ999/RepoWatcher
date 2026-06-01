import { Elysia, t } from "elysia";
import { db, repoTrafficDaily } from "@repowatcher/db";
import { eq, like, desc } from "drizzle-orm";
import { auth } from "./auth";
import { env } from "./env";
import { syncUserRepos, getGitHubAccessToken, syncAllUsers } from "./services/sync";
import { log, initLogger, auditRedactPreset } from "evlog";
import { createFsDrain } from "evlog/fs";

// Initialize wide-event telemetry and secure audit logs
initLogger({
  drain: createFsDrain({
    dir: ".evlog/logs",
  }),
  redact: auditRedactPreset,
});

// Initialize ElysiaJS server
const app = new Elysia()
  // Manual custom CORS middleware to remain dependency-free and compliant
  .onRequest(({ request, set }) => {
    const origin = request.headers.get("origin");
    if (origin) {
      const isLocalhost =
        /^http:\/\/localhost(:\d+)?$/.test(origin) || /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin);
      const isProductionOrigin = env.APP_URL && origin === env.APP_URL;

      if (isLocalhost || isProductionOrigin) {
        set.headers["Access-Control-Allow-Origin"] = origin;
        set.headers["Access-Control-Allow-Credentials"] = "true";
        set.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH";
        set.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization, Cookie";
      }
    }

    if (request.method === "OPTIONS") {
      set.status = 204;
      return "";
    }
  })

  // Mount BetterAuth natively to standard web request handlers
  .mount(auth.handler)

  // Centralized Request Logger
  .onRequest(({ request }) => {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api")) {
      log.info("HTTP Request", {
        method: request.method,
        path: url.pathname,
      });
    }
  })

  // QA Test Mode Session Interceptors delegated to better-auth when not in QA mode
  .get("/api/auth/get-session", async ({ request }) => {
    if (env.QA_TEST_MODE === "true") {
      const cookieHeader = request.headers.get("cookie") || "";
      if (cookieHeader.includes("qa_session=true")) {
        return {
          user: {
            id: "mock-user-id",
            name: "PerkyZZ999",
            email: "developer@repowatcher.dev",
            emailVerified: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            image: "https://github.com/identicons/guest.png",
          },
          session: {
            id: "mock-session-id",
            userId: "mock-user-id",
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
            token: "mock-session-token",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        };
      }
      return null;
    }
    return auth.handler(request);
  })

  .get("/api/auth/login/github", async ({ request, set, redirect }) => {
    const url = new URL(request.url);
    const callbackURL = url.searchParams.get("callbackURL") || "/dashboard";

    const referer = request.headers.get("referer");
    const frontendOrigin = referer
      ? new URL(referer).origin
      : env.APP_URL || "http://localhost:5173";
    let resolvedCallback = callbackURL;
    if (callbackURL.startsWith("/")) {
      resolvedCallback = `${frontendOrigin}${callbackURL}`;
    }

    if (env.QA_TEST_MODE === "true") {
      set.headers["Set-Cookie"] = "qa_session=true; Path=/; SameSite=Lax";
      return redirect(resolvedCallback);
    }

    // Forward to the correct Better Auth social sign-in endpoint.
    // Note: the frontend now uses authClient.signIn.social() directly
    // and should not reach this fallback route in normal usage.
    return redirect(
      `/api/auth/sign-in/social?provider=github&callbackURL=${encodeURIComponent(resolvedCallback)}`,
    );
  })

  .post("/api/auth/sign-out", async ({ request, set }) => {
    if (env.QA_TEST_MODE === "true") {
      set.headers["Set-Cookie"] = "qa_session=; Path=/; Max-Age=0; SameSite=Lax";
      return { success: true };
    }
    return auth.handler(request);
  })

  // Base Health Check endpoint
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

  // Retrieve aggregated repositories list
  // fallow-ignore-next-line complexity
  .get(
    "/api/repos",
    async ({ request, set }) => {
      // 1. Validate session
      let session = await auth.api
        .getSession({
          headers: request.headers,
        })
        .catch(() => null);

      // QA Test Mode bypass: simulate an active user session using browser cookies
      if (env.QA_TEST_MODE === "true") {
        const cookieHeader = request.headers.get("cookie") || "";
        if (cookieHeader.includes("qa_session=true")) {
          session = {
            user: {
              id: "mock-user-id",
              name: "PerkyZZ999",
              email: "developer@repowatcher.dev",
              emailVerified: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            session: {
              id: "mock-session-id",
              userId: "mock-user-id",
              expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
              token: "mock-session-token",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          };
        }
      }

      if (!session || !session.user) {
        log.audit.deny("Unauthorized repository list request", {
          action: "repos.list",
          actor: { type: "system", id: "anonymous" },
        });
        set.status = 401;
        return { error: "Unauthorized" };
      }

      const userId = session.user.id;

      // 2. Fetch user's GitHub access token via shared service helper
      const token = await getGitHubAccessToken(userId);

      if (!token) {
        if (env.QA_TEST_MODE === "true" && userId === "mock-user-id") {
          return [
            {
              id: "repowatcher",
              owner: "PerkyZZ999",
              name: "RepoWatcher",
              description:
                "Lifetime analytics dashboard for your GitHub repositories. Edge-native SQLite storage.",
              stars: 42,
              views: 1280,
              clones: 340,
              updatedDaysAgo: 0,
              growthRate: 15.4,
            },
            {
              id: "elysia-eden",
              owner: "PerkyZZ999",
              name: "elysia-eden-demo",
              description: "100% type-safe RPC treaty between Elysia backend and Vite client.",
              stars: 12,
              views: 450,
              clones: 95,
              updatedDaysAgo: 1,
              growthRate: 8.2,
            },
            {
              id: "tsgo",
              owner: "PerkyZZ999",
              name: "tsgo-check",
              description:
                "Go-based TypeScript 7.0 compiler check runner for high-performance builds.",
              stars: 188,
              views: 4590,
              clones: 1210,
              updatedDaysAgo: 0,
              growthRate: 24.1,
            },
          ];
        }
        set.status = 400;
        return { error: "GitHub credentials not found" };
      }

      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "User-Agent": "RepoWatcher-API",
      };

      try {
        // 3. Fetch fresh repos list from GitHub
        const reposRes = await fetch("https://api.github.com/user/repos?per_page=100&type=owner", {
          headers,
        });
        if (!reposRes.ok) {
          set.status = reposRes.status;
          return { error: `Failed to fetch from GitHub: ${reposRes.statusText}` };
        }

        const githubRepos: any[] = await reposRes.json();

        // Get user's GitHub login username dynamically from returned owner logins or fallback to /user fetch
        let githubLogin = "";
        if (githubRepos.length > 0) {
          githubLogin = githubRepos[0].owner.login;
        } else {
          const userRes = await fetch("https://api.github.com/user", { headers });
          if (userRes.ok) {
            const githubUser = await userRes.json();
            githubLogin = githubUser.login;
          }
        }

        // 4. Retrieve local views and clones aggregates from DB (Select Only Needed Columns)
        const localStats = await db
          .select({
            repoId: repoTrafficDaily.repoId,
            views: repoTrafficDaily.views,
            clones: repoTrafficDaily.clones,
          })
          .from(repoTrafficDaily)
          .where(like(repoTrafficDaily.repoId, `${githubLogin || "%"}/%`));

        // Group local aggregates by repoId
        const aggregates = new Map<string, { views: number; clones: number }>();
        for (const row of localStats) {
          const existing = aggregates.get(row.repoId) || { views: 0, clones: 0 };
          existing.views += row.views;
          existing.clones += row.clones;
          aggregates.set(row.repoId, existing);
        }

        // 5. Merge fresh metadata with local aggregates
        const mergedRepos = githubRepos.map((repo) => {
          const repoId = repo.full_name;
          const stats = aggregates.get(repoId) || { views: 0, clones: 0 };

          return {
            id: String(repo.id),
            owner: repo.owner.login,
            name: repo.name,
            description: repo.description || "No description provided.",
            stars: repo.stargazers_count,
            views: stats.views,
            clones: stats.clones,
            updatedDaysAgo: 0,
            growthRate: 0.0,
          };
        });

        // 6. Proactively trigger initial sync in background if no local history exists at all
        if (localStats.length === 0 && githubRepos.length > 0) {
          log.info("Triggering initial proactive background sync for new user", { userId });
          syncUserRepos(userId).catch((err) => {
            log.error("Proactive background sync failed", { userId, error: err.message });
          });
        }

        return mergedRepos;
      } catch (err: any) {
        log.error("Failed in GET /api/repos", { userId, error: err.message });
        set.status = 500;
        return { error: "Internal server error" };
      }
    },
    {
      response: {
        200: t.Array(
          t.Object({
            id: t.String(),
            owner: t.String(),
            name: t.String(),
            description: t.String(),
            stars: t.Number(),
            views: t.Number(),
            clones: t.Number(),
            updatedDaysAgo: t.Number(),
            growthRate: t.Number(),
          }),
        ),
        400: t.Object({ error: t.String() }),
        401: t.Object({ error: t.String() }),
        500: t.Object({ error: t.String() }),
      },
    },
  )

  // Retrieve daily historical trend data for a single repo
  // fallow-ignore-next-line complexity
  .get(
    "/api/repos/history",
    async ({ query: { repoId }, request, set }) => {
      // 1. Validate session
      let session = await auth.api
        .getSession({
          headers: request.headers,
        })
        .catch(() => null);

      // QA Test Mode bypass: simulate active user session using browser cookies
      if (env.QA_TEST_MODE === "true") {
        const cookieHeader = request.headers.get("cookie") || "";
        if (cookieHeader.includes("qa_session=true")) {
          session = {
            user: {
              id: "mock-user-id",
              name: "PerkyZZ999",
              email: "developer@repowatcher.dev",
              emailVerified: true,
              createdAt: new Date(),
              updatedAt: new Date(),
            },
            session: {
              id: "mock-session-id",
              userId: "mock-user-id",
              expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
              token: "mock-session-token",
              createdAt: new Date(),
              updatedAt: new Date(),
            },
          };
        }
      }

      if (!session || !session.user) {
        log.audit.deny("Unauthorized history request", {
          action: "repo.viewHistory",
          actor: { type: "system", id: "anonymous" },
        });
        set.status = 401;
        return { error: "Unauthorized" };
      }

      // Secure check: verify the repo belongs to the logged-in user
      let githubLogin = "";
      if (env.QA_TEST_MODE === "true" && session.user.id === "mock-user-id") {
        githubLogin = "PerkyZZ999";
      } else {
        const token = await getGitHubAccessToken(session.user.id);
        if (token) {
          const userRes = await fetch("https://api.github.com/user", {
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/vnd.github+json",
              "User-Agent": "RepoWatcher-API",
            },
          });
          if (userRes.ok) {
            const githubUser = await userRes.json();
            githubLogin = githubUser.login;
          }
        }
      }

      if (!githubLogin) {
        set.status = 500;
        return { error: "Failed to resolve GitHub username" };
      }

      const userPrefix = `${githubLogin}/`;
      if (!repoId.startsWith(userPrefix)) {
        log.audit.deny("Forbidden: repository does not belong to user", {
          action: "repo.viewHistory",
          actor: { type: "user", id: session.user.id, email: session.user.email },
          target: { type: "repo", id: repoId },
        });
        set.status = 403;
        return { error: "Forbidden: You do not own this repository" };
      }

      try {
        // Query last 30 days of daily historical records (Select Only Needed Columns)
        const history = await db
          .select({
            date: repoTrafficDaily.date,
            views: repoTrafficDaily.views,
            clones: repoTrafficDaily.clones,
            stars: repoTrafficDaily.stars,
          })
          .from(repoTrafficDaily)
          .where(eq(repoTrafficDaily.repoId, repoId))
          .orderBy(desc(repoTrafficDaily.date))
          .limit(30);

        // QA Test Mode: generate standard historical records for chart rendering when SQLite table is empty
        if (
          history.length === 0 &&
          env.QA_TEST_MODE === "true" &&
          session.user.id === "mock-user-id"
        ) {
          const mockHistory = [];
          for (let i = 14; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().substring(0, 10);
            mockHistory.push({
              date: dateStr,
              views: Math.floor(50 + Math.random() * 80 + (14 - i) * 5),
              clones: Math.floor(10 + Math.random() * 20 + (14 - i) * 2),
              stars: Math.floor(30 + (14 - i)),
            });
          }
          return mockHistory;
        }

        // Return sorted chronologically for chart display
        return history.reverse().map((row) => ({
          date: row.date,
          views: row.views,
          clones: row.clones,
          stars: row.stars,
        }));
      } catch (err: any) {
        log.error("Failed in GET /api/repos/history", { repoId, error: err.message });
        set.status = 500;
        return { error: "Internal server error" };
      }
    },
    {
      query: t.Object({
        repoId: t.String(),
      }),
      response: {
        200: t.Array(
          t.Object({
            date: t.String(),
            views: t.Number(),
            clones: t.Number(),
            stars: t.Number(),
          }),
        ),
        400: t.Object({ error: t.String() }),
        401: t.Object({ error: t.String() }),
        403: t.Object({ error: t.String() }),
        500: t.Object({ error: t.String() }),
      },
    },
  )

  // Trigger an immediate manual traffic synchronization for the user
  // fallow-ignore-next-line complexity
  .post(
    "/api/sync",
    async ({ request, set }) => {
      // 1. Validate session
      const session = await auth.api.getSession({
        headers: request.headers,
      });

      if (!session || !session.user) {
        log.audit.deny("Unauthorized manual sync request", {
          action: "repo.sync",
          actor: { type: "system", id: "anonymous" },
        });
        set.status = 401;
        return { error: "Unauthorized" };
      }

      const userId = session.user.id;

      try {
        // Execute sync service
        const syncResult = await syncUserRepos(userId);
        if (!syncResult.success) {
          log.audit({
            action: "repo.sync",
            actor: { type: "user", id: userId, email: session.user.email },
            outcome: "failure",
            reason: syncResult.error || "Sync failed",
          });
          set.status = 500;
          return { error: syncResult.error || "Sync failed" };
        }

        log.audit({
          action: "repo.sync",
          actor: { type: "user", id: userId, email: session.user.email },
          outcome: "success",
          target: { type: "user", id: userId },
        });

        return {
          status: "success",
          reposSynced: syncResult.reposSynced,
        };
      } catch (err: any) {
        log.audit({
          action: "repo.sync",
          actor: { type: "user", id: userId, email: session.user.email },
          outcome: "failure",
          reason: err.message,
        });
        log.error("Failed in POST /api/sync", { userId, error: err.message });
        set.status = 500;
        return { error: "Internal server error" };
      }
    },
    {
      response: {
        200: t.Object({
          status: t.Literal("success"),
          reposSynced: t.Number(),
        }),
        401: t.Object({ error: t.String() }),
        500: t.Object({ error: t.String() }),
      },
    },
  )

  // Trigger global immediate background sync for all registered users (Admin action)
  // fallow-ignore-next-line complexity
  .post(
    "/api/admin/sync-all",
    async ({ request, set }) => {
      const session = await auth.api.getSession({
        headers: request.headers,
      });

      if (!session || !session.user) {
        log.audit.deny("Unauthorized admin sync-all request", {
          action: "admin.syncAll",
          actor: { type: "system", id: "anonymous" },
        });
        set.status = 401;
        return { error: "Unauthorized" };
      }

      const userId = session.user.id;

      try {
        const syncResult = await syncAllUsers();
        if (!syncResult.success) {
          log.audit({
            action: "admin.syncAll",
            actor: { type: "user", id: userId, email: session.user.email },
            outcome: "failure",
            reason: "Global sync failed",
          });
        } else {
          log.audit({
            action: "admin.syncAll",
            actor: { type: "user", id: userId, email: session.user.email },
            outcome: "success",
            target: { type: "system", id: "all-users" },
          });
        }
        return syncResult;
      } catch (err: any) {
        log.audit({
          action: "admin.syncAll",
          actor: { type: "user", id: userId, email: session.user.email },
          outcome: "failure",
          reason: err.message,
        });
        log.error("Failed in POST /api/admin/sync-all", { error: err.message });
        set.status = 500;
        return { error: "Internal server error" };
      }
    },
    {
      response: {
        200: t.Object({
          success: t.Boolean(),
          usersSynced: t.Number(),
          totalReposSynced: t.Number(),
        }),
        401: t.Object({ error: t.String() }),
        500: t.Object({ error: t.String() }),
      },
    },
  )

  // Centralized Error Handling Handler
  .onError(({ code, error, set }) => {
    log.error("API Router Error encountered", {
      code,
      message: error.message,
      stack: error.stack,
    });

    set.status = code === "VALIDATION" ? 400 : 500;
    return {
      error: error.message || "Internal server error",
      code,
    };
  })

  // Start the server
  .listen(3000);

console.log(`🦊 Elysia API is running at http://${app.server?.hostname}:${app.server?.port}`);

export { auth } from "./auth";

// Export type signature for client-side Elysia Eden Treaty autocompletion
export type App = typeof app;
