import React, { useState, useMemo } from "react";
import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  Link,
  useParams,
  useNavigate,
} from "@tanstack/react-router";
import {
  Github,
  Eye,
  GitFork,
  Star,
  Activity,
  ShieldCheck,
  Search,
  ArrowLeft,
  ChevronRight,
  TrendingUp,
  ExternalLink,
  RotateCw,
  LogOut,
  Calendar,
} from "lucide-react";
import { useSession } from "./hooks/useSession";
import { TrafficChart } from "./components/TrafficChart";
import { api } from "./lib/eden";

// ============================================================================
// 1. Root Layout Route
// ============================================================================
const rootRoute = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const { user, isLoading, logout } = useSession();

  React.useEffect(() => {
    const _api = api;
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#0d0f11] text-[#e2e8f0] font-mono selection:bg-[#4ca679] selection:text-[#0d0f11]">
      {/* Monospace Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-[#222930] bg-[#14181c] bg-opacity-95 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="text-xl font-bold tracking-tight text-[#4ca679] flex items-center gap-2 hover:opacity-90"
          >
            👁️ REPO_WATCHER
          </Link>
          <span className="text-[10px] px-1.5 py-0.5 border border-[#222930] rounded-sm text-[#8a9a86] bg-[#0d0f11]">
            v0.1.0-alpha
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs">
          {isLoading ? (
            <span className="text-[#8a9a86] animate-pulse">CONNECTING...</span>
          ) : user ? (
            <div className="flex items-center gap-3">
              <img
                src={user.image || "https://github.com/identicons/guest.png"}
                alt={user.name}
                className="w-5 h-5 rounded-full border border-[#222930]"
              />
              <span className="text-[#8a9a86] max-w-[120px] truncate">{user.name}</span>
              <button
                onClick={() => logout()}
                className="flex items-center gap-1 text-[#d98d5b] hover:underline cursor-pointer border-none bg-transparent"
              >
                <LogOut size={12} className="stroke-[1.5]" />
                [LOGOUT]
              </button>
            </div>
          ) : (
            <span className="flex items-center gap-1.5 text-[#52b788]">
              <ShieldCheck size={14} className="stroke-[1.5]" />
              [GUEST_MODE]
            </span>
          )}
          <span className="hidden md:inline text-[#8a9a86]">
            SYS_TIME: {new Date().getUTCFullYear()}-
            {String(new Date().getUTCMonth() + 1).padStart(2, "0")}-
            {String(new Date().getUTCDate()).padStart(2, "0")}
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col w-full">
        <Outlet />
      </main>

      {/* Monospace Footer */}
      <footer className="py-4 text-center text-[10px] text-[#8a9a86] border-t border-[#222930] bg-[#14181c]">
        <span>[REPO_WATCHER_MAIN] // EDGE_NATIVE // TURSO_DATABASE // TS_7.0</span>
      </footer>
    </div>
  );
}

// ============================================================================
// 2. Landing / Onboarding Route
// ============================================================================
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

function LandingPage() {
  const { isAuthenticated, isLoading } = useSession();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (isAuthenticated) {
      navigate({ to: "/dashboard" });
    }
  }, [isAuthenticated, navigate]);

  const handleLinkGithub = () => {
    // Standard BetterAuth GitHub redirect URL
    window.location.href =
      "/api/auth/login/github?callbackURL=" +
      encodeURIComponent(window.location.origin + "/dashboard");
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto text-center gap-8 my-auto">
      <div className="flex flex-col gap-3">
        <div className="inline-flex self-center items-center gap-1.5 px-2.5 py-0.5 border border-[#222930] rounded-sm bg-[#14181c] text-[#d98d5b] text-[10px] uppercase tracking-wider mb-2">
          ⚡ Bypassing GitHub's 14-day limit
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-[#e2e8f0]">
          Lifetime analytics for your <span className="text-[#d98d5b]">GitHub Repositories</span>.
        </h1>
        <p className="text-sm text-[#8a9a86] max-w-2xl mx-auto leading-relaxed mt-2">
          GitHub's Traffic API only retains daily views and clones for 14 days. RepoWatcher securely
          connects to your account, takes daily cron snapshots, and stores them in a Turso edge
          database so you retain your historical insights forever.
        </p>
      </div>

      {/* Bento Grid Analytics Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl mt-4">
        <div className="flex flex-col p-6 rounded-sm bg-[#14181c] border border-[#222930] text-left gap-4 hover:border-[#4ca679] transition-colors duration-300">
          <div className="flex items-center justify-between text-[#8a9a86]">
            <span className="text-[10px] font-semibold tracking-wider uppercase">
              [01] Traffic Metrics
            </span>
            <Eye size={18} className="text-[#4ca679] stroke-[1.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#e2e8f0]">Lifetime</span>
            <span className="text-xs text-[#8a9a86] mt-1">Daily views and uniques tracking</span>
          </div>
        </div>

        <div className="flex flex-col p-6 rounded-sm bg-[#14181c] border border-[#222930] text-left gap-4 hover:border-[#d98d5b] transition-colors duration-300">
          <div className="flex items-center justify-between text-[#8a9a86]">
            <span className="text-[10px] font-semibold tracking-wider uppercase">
              [02] Interaction
            </span>
            <GitFork size={18} className="text-[#d98d5b] stroke-[1.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#e2e8f0]">Retention</span>
            <span className="text-xs text-[#8a9a86] mt-1">Clones, popular paths, referrers</span>
          </div>
        </div>

        <div className="flex flex-col p-6 rounded-sm bg-[#14181c] border border-[#222930] text-left gap-4 hover:border-[#4ca679] transition-colors duration-300">
          <div className="flex items-center justify-between text-[#8a9a86]">
            <span className="text-[10px] font-semibold tracking-wider uppercase">[03] Growth</span>
            <Star size={18} className="text-[#d98d5b] stroke-[1.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-bold text-[#e2e8f0]">Persisted</span>
            <span className="text-xs text-[#8a9a86] mt-1">Star history and audience reach</span>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex flex-col items-center gap-4 mt-6">
        {isLoading ? (
          <button
            className="flex items-center gap-2.5 px-6 py-3 rounded-sm bg-[#222930] text-[#8a9a86] text-xs font-semibold"
            disabled
          >
            <RotateCw size={14} className="animate-spin" />
            SYNCHRONIZING SECURE SESSION...
          </button>
        ) : (
          <button
            className="flex items-center gap-2.5 px-6 py-3 rounded-sm bg-[#4ca679] hover:bg-opacity-90 active:translate-y-px text-[#0d0f11] text-xs font-semibold tracking-wider uppercase transition-all duration-200 cursor-pointer border-none font-bold"
            onClick={handleLinkGithub}
          >
            <Github size={14} className="stroke-[2]" />
            Link GitHub Account
          </button>
        )}
        <span className="text-[10px] text-[#8a9a86] flex items-center gap-1.5 justify-center">
          <Activity size={10} className="text-[#52b788] animate-pulse" />
          Active edge synchronization pipeline running
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 3. Dashboard Route
// ============================================================================
const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

// Mock repositories list matching structure
const MOCK_REPOSITORIES = [
  {
    id: "1",
    owner: "PerkyZZ999",
    name: "RepoWatcher",
    description: "Bypass GitHub's 14-day traffic retention limit with secure edge sync.",
    stars: 42,
    views: 1248,
    viewsUnique: 420,
    clones: 186,
    clonesUnique: 72,
    updatedDaysAgo: 0,
    growthRate: 18.4,
  },
  {
    id: "2",
    owner: "PerkyZZ999",
    name: "drizzle-edge",
    description: "Edge-compatible Turso client adapters and batch query pools.",
    stars: 128,
    views: 3410,
    viewsUnique: 1102,
    clones: 450,
    clonesUnique: 198,
    updatedDaysAgo: 1,
    growthRate: 5.2,
  },
  {
    id: "3",
    owner: "PerkyZZ999",
    name: "elysia-better-auth",
    description: "Direct native mounts and Session validation middleware for ElysiaJS.",
    stars: 74,
    views: 890,
    viewsUnique: 320,
    clones: 92,
    clonesUnique: 45,
    updatedDaysAgo: 3,
    growthRate: -2.1,
  },
  {
    id: "4",
    owner: "PerkyZZ999",
    name: "oxfmt-node",
    description: "Ultra-fast Go/Rust-based TypeScript code format wrapper.",
    stars: 15,
    views: 140,
    viewsUnique: 65,
    clones: 21,
    clonesUnique: 8,
    updatedDaysAgo: 4,
    growthRate: 12.0,
  },
];

// fallow-ignore-next-line complexity
function DashboardPage() {
  const { user, isAuthenticated, isLoading } = useSession();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"views" | "clones" | "stars" | "name">("views");
  const [isSyncing, setIsSyncing] = useState(false);

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isLoading, isAuthenticated, navigate]);

  const handleSyncNow = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
    }, 2000);
  };

  const filteredRepos = useMemo(() => {
    return MOCK_REPOSITORIES.filter(
      (repo) =>
        repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        repo.description.toLowerCase().includes(searchTerm.toLowerCase()),
    ).sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return b[sortBy] - a[sortBy];
    });
  }, [searchTerm, sortBy]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RotateCw className="animate-spin text-[#4ca679]" size={24} />
          <span className="text-xs text-[#8a9a86] tracking-widest">
            [LOADING_WORKSPACE_METRICS]
          </span>
        </div>
      </div>
    );
  }

  // Cohesive calculations
  const totalViews = MOCK_REPOSITORIES.reduce((acc, r) => acc + r.views, 0);
  const totalClones = MOCK_REPOSITORIES.reduce((acc, r) => acc + r.clones, 0);
  const totalStars = MOCK_REPOSITORIES.reduce((acc, r) => acc + r.stars, 0);

  return (
    <div className="flex-1 flex flex-col p-6 max-w-6xl mx-auto w-full gap-6">
      {/* Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222930] pb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#e2e8f0]">Repository Dashboard</h1>
          <p className="text-xs text-[#8a9a86] mt-1">
            Logged in as <span className="text-[#4ca679]">{user?.name}</span> // Displaying
            aggregated edge traffic stats
          </p>
        </div>
        <button
          onClick={handleSyncNow}
          disabled={isSyncing}
          className="flex items-center self-start md:self-center gap-2 px-4 py-2 border border-[#222930] rounded-sm bg-[#14181c] hover:bg-[#222930] text-xs text-[#e2e8f0] cursor-pointer disabled:opacity-50"
        >
          <RotateCw
            size={12}
            className={`${isSyncing ? "animate-spin text-[#4ca679]" : "text-[#d98d5b]"}`}
          />
          {isSyncing ? "[SYNCING_GITHUB_API...]" : "[FORCE_DATABASE_SYNC]"}
        </button>
      </div>

      {/* Aggregate Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-2">
          <div className="flex justify-between items-center text-[10px] text-[#8a9a86]">
            <span>TOTAL VIEWS (ALL TIME)</span>
            <Eye size={14} className="text-[#4ca679]" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold tracking-tight text-[#e2e8f0]">
              {totalViews.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#4ca679] flex items-center gap-0.5">
              <TrendingUp size={10} /> +12.4%
            </span>
          </div>
        </div>

        <div className="p-4 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-2">
          <div className="flex justify-between items-center text-[10px] text-[#8a9a86]">
            <span>TOTAL CLONES (ALL TIME)</span>
            <GitFork size={14} className="text-[#d98d5b]" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold tracking-tight text-[#e2e8f0]">
              {totalClones.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#d98d5b] flex items-center gap-0.5">
              <TrendingUp size={10} /> +8.1%
            </span>
          </div>
        </div>

        <div className="p-4 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-2">
          <div className="flex justify-between items-center text-[10px] text-[#8a9a86]">
            <span>STAR COUNT</span>
            <Star size={14} className="text-[#d98d5b]" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-3xl font-bold tracking-tight text-[#e2e8f0]">
              {totalStars.toLocaleString()}
            </span>
            <span className="text-[10px] text-[#8a9a86]">Aggregated total</span>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 border border-[#222930] rounded-sm bg-[#14181c]">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a9a86]" size={14} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search repositories..."
            className="w-full bg-[#0d0f11] border border-[#222930] rounded-sm py-1.5 pl-9 pr-4 text-xs text-[#e2e8f0] focus:border-[#4ca679] focus:outline-none placeholder-[#8a9a86]"
          />
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 text-xs w-full sm:w-auto justify-end">
          <span className="text-[#8a9a86] text-[10px]">SORT BY:</span>
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="bg-[#0d0f11] border border-[#222930] rounded-sm px-2 py-1 text-xs text-[#e2e8f0] focus:border-[#4ca679] focus:outline-none cursor-pointer"
          >
            <option value="views">Views count</option>
            <option value="clones">Clones count</option>
            <option value="stars">Star count</option>
            <option value="name">Repo Name</option>
          </select>
        </div>
      </div>

      {/* Repositories Technical Grid/List */}
      <div className="flex flex-col border border-[#222930] rounded-sm bg-[#14181c] overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-12 px-4 py-3 border-b border-[#222930] bg-[#0d0f11] text-[10px] text-[#8a9a86] font-bold uppercase tracking-wider">
          <div className="col-span-5 sm:col-span-6">Repository info</div>
          <div className="col-span-2 text-right">Stars</div>
          <div className="col-span-2 text-right">Views</div>
          <div className="col-span-2 text-right">Clones</div>
          <div className="col-span-1 text-center"></div>
        </div>

        {/* Repositories Rows */}
        {filteredRepos.length > 0 ? (
          <div className="flex flex-col divide-y divide-[#222930]">
            {filteredRepos.map((repo) => (
              <div
                key={repo.id}
                className="grid grid-cols-12 px-4 py-4 items-center hover:bg-[#0d0f11] transition-colors duration-150"
              >
                <div className="col-span-5 sm:col-span-6 flex flex-col gap-1 pr-4">
                  <Link
                    to={`/repo/${repo.id}`}
                    className="text-sm font-bold text-[#e2e8f0] hover:text-[#4ca679] hover:underline flex items-center gap-1.5"
                  >
                    {repo.name}
                  </Link>
                  <span className="text-xs text-[#8a9a86] line-clamp-1">{repo.description}</span>
                  <span className="text-[10px] text-[#8a9a86] mt-1">
                    SYS_STATUS:{" "}
                    {repo.updatedDaysAgo === 0
                      ? "Synced just now"
                      : `Synced ${repo.updatedDaysAgo} days ago`}
                  </span>
                </div>
                <div className="col-span-2 text-right text-xs font-semibold text-[#e2e8f0]">
                  {repo.stars.toLocaleString()}
                </div>
                <div className="col-span-2 text-right text-xs font-semibold text-[#4ca679]">
                  {repo.views.toLocaleString()}
                </div>
                <div className="col-span-2 text-right text-xs font-semibold text-[#d98d5b]">
                  {repo.clones.toLocaleString()}
                </div>
                <div className="col-span-1 flex justify-center">
                  <Link to={`/repo/${repo.id}`} className="text-[#8a9a86] hover:text-[#e2e8f0]">
                    <ChevronRight size={16} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-[#8a9a86]">
            No repositories found matching search query.
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 4. Repository Detail Route
// ============================================================================
const repoDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/repo/$repoId",
  component: RepoDetailPage,
});

// Mock daily historical records for charting
const MOCK_TRAFFIC_HISTORY = [
  { date: "2026-05-25", views: 42, viewsUnique: 15, clones: 10, clonesUnique: 3 },
  { date: "2026-05-26", views: 88, viewsUnique: 32, clones: 14, clonesUnique: 5 },
  { date: "2026-05-27", views: 110, viewsUnique: 45, clones: 28, clonesUnique: 12 },
  { date: "2026-05-28", views: 95, viewsUnique: 38, clones: 19, clonesUnique: 9 },
  { date: "2026-05-29", views: 135, viewsUnique: 58, clones: 32, clonesUnique: 18 },
  { date: "2026-05-30", views: 178, viewsUnique: 72, clones: 45, clonesUnique: 22 },
  { date: "2026-05-31", views: 220, viewsUnique: 95, clones: 52, clonesUnique: 25 },
];

const MOCK_REFERRERS = [
  { name: "github.com", count: 840, uniques: 310 },
  { name: "google.com", count: 180, uniques: 65 },
  { name: "hn.algolia.com", count: 120, uniques: 52 },
  { name: "t.co (Twitter)", count: 95, uniques: 38 },
];

const MOCK_PATHS = [
  { name: "/README.md", count: 620, uniques: 240 },
  { name: "/docs/CONSTRAINTS.md", count: 320, uniques: 110 },
  { name: "/src/index.ts", count: 150, uniques: 54 },
];

// fallow-ignore-next-line complexity
function RepoDetailPage() {
  const { repoId } = useParams({ from: "/repo/$repoId" });
  const { isAuthenticated, isLoading } = useSession();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isLoading, isAuthenticated, navigate]);

  // Find repository info based on ID
  const repo = useMemo(() => {
    return MOCK_REPOSITORIES.find((r) => r.id === repoId) || MOCK_REPOSITORIES[0];
  }, [repoId]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RotateCw className="animate-spin text-[#4ca679]" size={24} />
          <span className="text-xs text-[#8a9a86] tracking-widest">
            [LOADING_REPOSITORY_DETAILS]
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 max-w-6xl mx-auto w-full gap-6">
      {/* Navigation Header */}
      <div className="flex items-center gap-2">
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 px-3 py-1.5 border border-[#222930] rounded-sm text-xs text-[#8a9a86] hover:text-[#e2e8f0] bg-[#14181c] cursor-pointer"
        >
          <ArrowLeft size={12} />
          [BACK_TO_DASHBOARD]
        </Link>
      </div>

      {/* Repo Details Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#222930] pb-6 bg-[#14181c] p-6 rounded-sm border">
        <div className="flex flex-col gap-1">
          <span className="text-[#8a9a86] text-[10px] tracking-widest uppercase">
            INSIGHTS FOR:
          </span>
          <h1 className="text-3xl font-extrabold text-[#e2e8f0] tracking-tight flex items-center gap-2">
            {repo.owner} / <span className="text-[#d98d5b]">{repo.name}</span>
          </h1>
          <p className="text-xs text-[#8a9a86] mt-1.5 leading-relaxed max-w-2xl">
            {repo.description}
          </p>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#e2e8f0]">
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[10px] text-[#8a9a86]">STARS</span>
            <span className="text-lg font-bold text-[#d98d5b] flex items-center gap-1">
              <Star size={14} className="fill-[#d98d5b] stroke-[#d98d5b]" /> {repo.stars}
            </span>
          </div>
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[10px] text-[#8a9a86]">GROWTH RATE</span>
            <span
              className={`text-lg font-bold ${repo.growthRate >= 0 ? "text-[#4ca679]" : "text-[#d98d5b]"} flex items-center gap-0.5`}
            >
              <TrendingUp size={14} /> {repo.growthRate >= 0 ? "+" : ""}
              {repo.growthRate}%
            </span>
          </div>
        </div>
      </div>

      {/* Time Series Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views Chart */}
        <div className="p-6 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-[10px] text-[#8a9a86] tracking-wider font-bold">
                DAILY TRAFFIC (VIEWS)
              </span>
              <span className="text-xl font-bold text-[#4ca679] mt-0.5">
                {repo.views.toLocaleString()} Total views
              </span>
            </div>
            <Eye size={18} className="text-[#4ca679]" />
          </div>

          <TrafficChart
            data={MOCK_TRAFFIC_HISTORY.map((d) => ({ date: d.date, value: d.views }))}
            lineColor="#4ca679"
            gradientId="viewsGrad"
          />
        </div>

        {/* Clones Chart */}
        <div className="p-6 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-[10px] text-[#8a9a86] tracking-wider font-bold">
                DAILY TRAFFIC (CLONES)
              </span>
              <span className="text-xl font-bold text-[#d98d5b] mt-0.5">
                {repo.clones.toLocaleString()} Total clones
              </span>
            </div>
            <GitFork size={18} className="text-[#d98d5b]" />
          </div>

          <TrafficChart
            data={MOCK_TRAFFIC_HISTORY.map((d) => ({ date: d.date, value: d.clones }))}
            lineColor="#d98d5b"
            gradientId="clonesGrad"
          />
        </div>
      </div>

      {/* Referrers and Popular Paths Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Referrers */}
        <div className="p-6 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-4">
          <div className="border-b border-[#222930] pb-2 flex justify-between items-center">
            <span className="text-xs font-bold text-[#e2e8f0] uppercase tracking-wider">
              [01] TOP REFERRERS
            </span>
            <ExternalLink size={14} className="text-[#8a9a86]" />
          </div>
          <div className="flex flex-col divide-y divide-[#222930] text-xs">
            <div className="grid grid-cols-12 pb-2 text-[10px] text-[#8a9a86] font-bold uppercase tracking-wider">
              <div className="col-span-6">Referrer Domain</div>
              <div className="col-span-3 text-right">Views</div>
              <div className="col-span-3 text-right">Unique</div>
            </div>
            {MOCK_REFERRERS.map((ref, i) => (
              <div key={i} className="grid grid-cols-12 py-2.5 items-center">
                <div className="col-span-6 font-bold text-[#e2e8f0]">{ref.name}</div>
                <div className="col-span-3 text-right text-[#4ca679] font-semibold">
                  {ref.count}
                </div>
                <div className="col-span-3 text-right text-[#8a9a86]">{ref.uniques}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Popular Paths */}
        <div className="p-6 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-4">
          <div className="border-b border-[#222930] pb-2 flex justify-between items-center">
            <span className="text-xs font-bold text-[#e2e8f0] uppercase tracking-wider">
              [02] POPULAR CONTENT PATHS
            </span>
            <Calendar size={14} className="text-[#8a9a86]" />
          </div>
          <div className="flex flex-col divide-y divide-[#222930] text-xs">
            <div className="grid grid-cols-12 pb-2 text-[10px] text-[#8a9a86] font-bold uppercase tracking-wider">
              <div className="col-span-6">Page Path</div>
              <div className="col-span-3 text-right">Views</div>
              <div className="col-span-3 text-right">Unique</div>
            </div>
            {MOCK_PATHS.map((path, i) => (
              <div key={i} className="grid grid-cols-12 py-2.5 items-center">
                <div className="col-span-6 font-bold text-[#e2e8f0] truncate pr-4">{path.name}</div>
                <div className="col-span-3 text-right text-[#4ca679] font-semibold">
                  {path.count}
                </div>
                <div className="col-span-3 text-right text-[#8a9a86]">{path.uniques}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. Mount the Routing Tree & Exports
// ============================================================================
const routeTree = rootRoute.addChildren([indexRoute, dashboardRoute, repoDetailRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
