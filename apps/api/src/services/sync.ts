import { db, user as userTable, account as accountTable, repoTrafficDaily } from "@repowatcher/db";
import { eq, and, sql } from "drizzle-orm";
import { log } from "evlog";
import { symmetricDecrypt } from "better-auth/crypto";
import { env } from "../env";

interface GitHubTrafficPoint {
  timestamp: string;
  count: number;
  uniques: number;
}

interface GitHubViewsResponse {
  count: number;
  uniques: number;
  views: GitHubTrafficPoint[];
}

interface GitHubClonesResponse {
  count: number;
  uniques: number;
  clones: GitHubTrafficPoint[];
}

interface GitHubRepoInfo {
  full_name: string;
  stargazers_count: number;
  description: string | null;
}

/**
 * Decrypts a token encrypted with better-auth's symmetricEncrypt.
 * Falls back to the raw token if decryption fails or if it's already plaintext.
 */
async function decryptToken(token: string | null): Promise<string | null> {
  if (!token) return null;
  const secret = env.BETTER_AUTH_SECRET;
  if (!secret) {
    log.warn("BETTER_AUTH_SECRET environment variable is not defined; token decryption skipped.");
    return token;
  }
  try {
    const decrypted = await symmetricDecrypt({
      key: secret,
      data: token,
    });
    return decrypted;
  } catch {
    // If decryption fails, it's likely a plaintext token; return it directly
    return token;
  }
}

/**
 * Helper to fetch a user's GitHub OAuth access token from the database
 */
export async function getGitHubAccessToken(userId: string): Promise<string | null> {
  const accounts = await db
    .select({
      accessToken: accountTable.accessToken,
    })
    .from(accountTable)
    .where(and(eq(accountTable.userId, userId), eq(accountTable.providerId, "github")))
    .limit(1);

  const rawToken = accounts[0]?.accessToken || null;
  return decryptToken(rawToken);
}

/**
 * Sync all repositories and traffic metrics for a specific user
 */
// fallow-ignore-next-line complexity
export async function syncUserRepos(
  userId: string,
): Promise<{ success: boolean; reposSynced: number; error?: string }> {
  try {
    log.info("Starting background repository sync for user", { userId });

    // 1. Fetch user's GitHub access token via shared helper
    const token = await getGitHubAccessToken(userId);

    if (!token) {
      log.warn("No linked GitHub OAuth credentials found for user sync", { userId });
      return { success: false, reposSynced: 0, error: "Credentials not found" };
    }
    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "RepoWatcher-SyncWorker",
    };

    // 2. Query user's repositories from GitHub
    // per_page=100 & type=owner retrieves all repos owned directly by the authenticated user
    const reposRes = await fetch("https://api.github.com/user/repos?per_page=100&type=owner", {
      headers,
    });
    if (!reposRes.ok) {
      const errorText = await reposRes.text();
      log.error("Failed to fetch user repositories from GitHub", {
        userId,
        status: reposRes.status,
        errorText,
      });
      return { success: false, reposSynced: 0, error: `GitHub API error: ${reposRes.status}` };
    }

    const repos: GitHubRepoInfo[] = await reposRes.json();
    log.info("Retrieved repositories list from GitHub", { userId, repoCount: repos.length });

    let syncedCount = 0;
    const todayStr = new Date().toISOString().substring(0, 10);

    for (const repo of repos) {
      const repoId = repo.full_name;
      log.info("Syncing traffic metrics for repository", { repoId });

      // Fetch views and clones in parallel
      const [viewsRes, clonesRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${repoId}/traffic/views`, { headers }),
        fetch(`https://api.github.com/repos/${repoId}/traffic/clones`, { headers }),
      ]);

      if (!viewsRes.ok || !clonesRes.ok) {
        log.warn("Skipping repository traffic sync due to sub-resource fetch failure", {
          repoId,
          viewsStatus: viewsRes.status,
          clonesStatus: clonesRes.status,
        });
        continue;
      }

      const viewsData: GitHubViewsResponse = await viewsRes.json();
      const clonesData: GitHubClonesResponse = await clonesRes.json();

      // Merge views and clones by date in a daily map
      const dailyMetrics = new Map<string, { views: number; clones: number; stars: number }>();

      // Populate views
      if (viewsData.views && Array.isArray(viewsData.views)) {
        for (const pt of viewsData.views) {
          const dateStr = pt.timestamp.substring(0, 10);
          dailyMetrics.set(dateStr, {
            views: pt.count,
            clones: 0,
            stars: 0,
          });
        }
      }

      // Populate clones (merging with views)
      if (clonesData.clones && Array.isArray(clonesData.clones)) {
        for (const pt of clonesData.clones) {
          const dateStr = pt.timestamp.substring(0, 10);
          const existing = dailyMetrics.get(dateStr);
          if (existing) {
            existing.clones = pt.count;
          } else {
            dailyMetrics.set(dateStr, {
              views: 0,
              clones: pt.count,
              stars: 0,
            });
          }
        }
      }

      // Record current stars on today's entry
      const todayEntry = dailyMetrics.get(todayStr);
      if (todayEntry) {
        todayEntry.stars = repo.stargazers_count;
      } else {
        dailyMetrics.set(todayStr, {
          views: 0,
          clones: 0,
          stars: repo.stargazers_count,
        });
      }

      // 3. Batchupsert into database using conditional merging pattern
      const metricsArray = Array.from(dailyMetrics.entries());
      if (metricsArray.length > 0) {
        await db.transaction(async (tx) => {
          for (const [dateStr, metrics] of metricsArray) {
            await tx
              .insert(repoTrafficDaily)
              .values({
                repoId,
                date: dateStr,
                views: metrics.views,
                clones: metrics.clones,
                stars: metrics.stars,
              })
              .onConflictDoUpdate({
                target: [repoTrafficDaily.repoId, repoTrafficDaily.date],
                set: {
                  views: sql`CASE WHEN excluded.views > 0 THEN excluded.views ELSE repo_traffic_daily.views END`,
                  clones: sql`CASE WHEN excluded.clones > 0 THEN excluded.clones ELSE repo_traffic_daily.clones END`,
                  stars: sql`CASE WHEN excluded.stars > 0 THEN excluded.stars ELSE repo_traffic_daily.stars END`,
                },
              });
          }
        });
      }

      syncedCount++;
    }

    log.info("User background sync completed successfully", { userId, reposSynced: syncedCount });
    return { success: true, reposSynced: syncedCount };
  } catch (err: any) {
    log.error("Unexpected error in background sync user handler", {
      userId,
      error: err.message || err,
    });
    return { success: false, reposSynced: 0, error: err.message || "Unknown error" };
  }
}

/**
 * Triggers sync process for all registered users in the database
 */
// fallow-ignore-next-line complexity
export async function syncAllUsers(): Promise<{
  success: boolean;
  usersSynced: number;
  totalReposSynced: number;
}> {
  try {
    log.info("Triggering global background traffic sync for all database users");

    // Fetch all connected user accounts
    const accounts = await db
      .select({
        userId: userTable.id,
        name: userTable.name,
      })
      .from(accountTable)
      .innerJoin(userTable, eq(accountTable.userId, userTable.id))
      .where(eq(accountTable.providerId, "github"));

    log.info("Found active user accounts with linked GitHub credentials", {
      count: accounts.length,
    });

    let totalReposSynced = 0;
    let usersSynced = 0;

    for (const acc of accounts) {
      const result = await syncUserRepos(acc.userId);
      if (result.success) {
        totalReposSynced += result.reposSynced;
        usersSynced++;
      }
    }

    log.info("Global background sync completed", { usersSynced, totalReposSynced });
    return { success: true, usersSynced, totalReposSynced };
  } catch (err: any) {
    log.error("Unexpected error during global background sync runner", {
      error: err.message || err,
    });
    return { success: false, usersSynced: 0, totalReposSynced: 0 };
  }
}
