import React, { useState, useMemo, useRef } from "react";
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
  Eye,
  GitFork,
  Star,
  Activity,
  ShieldCheck,
  Search,
  ArrowLeft,
  ChevronRight,
  RotateCw,
  LogOut,
} from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useSession } from "./hooks/useSession";
import { TrafficChart } from "./components/TrafficChart";
import { api } from "./lib/eden";
import { authClient } from "./lib/auth-client";
import { NetworkBackground } from "./components/NetworkBackground";

// ============================================================================
// Shared Types
// ============================================================================

interface RepoSummary {
  id: string;
  owner: string;
  name: string;
  description: string;
  stars: number;
  views: number;
  clones: number;
  updatedDaysAgo: number;
  growthRate: number;
}

// ============================================================================
// 1. Root Layout Route
// ============================================================================
const rootRoute = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  const { user, isLoading, logout } = useSession();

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

  const handleLinkGithub = async () => {
    await authClient.signIn.social({
      provider: "github",
      callbackURL: `${window.location.origin}/dashboard`,
    });
  };

  return (
    <div className="flex-1 flex flex-col justify-center relative crt-container overflow-hidden min-h-[calc(100vh-116px)]">
      {/* Interactive Node Mesh Canvas */}
      <NetworkBackground />

      {/* Retro scanline screen overlay */}
      <div className="crt-overlay" />
      <div className="crt-scanline" />

      {/* Landing content wrapper with technical scale-in */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto text-center gap-8 my-auto animate-technical-fade-in">
        <div className="flex flex-col gap-3">
          <div className="inline-flex self-center items-center gap-1.5 px-2.5 py-0.5 border border-[#222930] rounded-sm bg-[#14181c] text-[#d98d5b] text-[10px] uppercase tracking-wider mb-2 animate-pulse">
            ⚡ Bypassing GitHub's 14-day limit
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-[#e2e8f0]">
            Lifetime analytics for your{" "}
            <span className="text-[#d98d5b] hover:underline decoration-1 decoration-dotted">
              GitHub Repositories
            </span>
            .
          </h1>
          <p className="text-sm text-[#8a9a86] max-w-2xl mx-auto leading-relaxed mt-2">
            GitHub's Traffic API only retains daily views and clones for 14 days. RepoWatcher
            securely connects to your account, takes daily cron snapshots, and stores them in a
            Turso edge database so you retain your historical insights forever.
          </p>
        </div>

        {/* Bento Grid Analytics Features with custom lift-glow transitions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl mt-4">
          <div className="flex flex-col p-6 rounded-sm bg-[#14181c] border border-[#222930] text-left gap-4 tech-card-jade">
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

          <div className="flex flex-col p-6 rounded-sm bg-[#14181c] border border-[#222930] text-left gap-4 tech-card-copper">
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

          <div className="flex flex-col p-6 rounded-sm bg-[#14181c] border border-[#222930] text-left gap-4 tech-card-jade">
            <div className="flex items-center justify-between text-[#8a9a86]">
              <span className="text-[10px] font-semibold tracking-wider uppercase">
                [03] Growth
              </span>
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
              className="flex items-center gap-2.5 px-6 py-3 rounded-sm bg-[#4ca679] hover:bg-opacity-95 active:translate-y-px text-[#0d0f11] text-xs font-bold tracking-wider uppercase transition-all duration-200 cursor-pointer border border-transparent shadow-[0_0_10px_rgba(76,166,121,0.15)] hover:shadow-[0_0_18px_rgba(76,166,121,0.45)] hover:scale-[1.01]"
              onClick={handleLinkGithub}
            >
              <svg
                height="14"
                width="14"
                viewBox="0 0 16 16"
                fill="currentColor"
                className="opacity-90"
                aria-hidden="true"
              >
                <path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.35 3.12.91 0 .64.01 1.24.01 1.41 0 .21-.15.47-.55.38A8.013 8.013 0 0 1 0 8c0-4.42 3.58-8 8-8z" />
              </svg>
              Link GitHub Account
            </button>
          )}
          <span className="text-[10px] text-[#8a9a86] flex items-center gap-1.5 justify-center">
            <Activity size={10} className="text-[#52b788] animate-pulse" />
            Active edge synchronization pipeline running
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 3. Dashboard Route
// ============================================================================
interface ComparisonPoint {
  name: string;
  value: number;
}

interface ComparisonChartProps {
  title: string;
  data: ComparisonPoint[];
  color: string;
  gradientId: string;
}

// Custom High-Fidelity SVG Repository Comparison Bar Chart
function ComparisonChart({ title, data, color, gradientId }: ComparisonChartProps) {
  const width = 500;
  const height = 180;
  const paddingLeft = 120; // Space for Y-Axis labels
  const paddingRight = 40;
  const paddingTop = 15;
  const paddingBottom = 20;

  const maxVal = Math.max(...data.map((d) => d.value), 10);
  const chartWidth = width - paddingLeft - paddingRight;
  const barHeight = 16;
  const gap = 12;

  return (
    <div className="p-5 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-3">
      <div className="flex justify-between items-center border-b border-[#222930]/30 pb-2">
        <span className="text-[10px] text-[#8a9a86] font-bold uppercase tracking-wider">
          {title}
        </span>
      </div>
      <div className="w-full overflow-hidden bg-[#0d0f11] rounded-sm border border-[#222930] py-2 relative flex items-center justify-center">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={color} stopOpacity="0.1" />
              <stop offset="100%" stopColor={color} stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Grid Lines & X-Axis Value Ticks */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
            const x = paddingLeft + ratio * chartWidth;
            return (
              <g key={i}>
                <line
                  x1={x}
                  y1={paddingTop}
                  x2={x}
                  y2={height - paddingBottom}
                  stroke="#222930"
                  strokeWidth="0.5"
                  strokeDasharray="4 4"
                />
                <text
                  x={x}
                  y={height - 6}
                  textAnchor="middle"
                  fill="#8a9a86"
                  fontSize="7"
                  fontFamily="monospace"
                >
                  {Math.round(ratio * maxVal).toLocaleString()}
                </text>
              </g>
            );
          })}

          {/* Render Bars and Y-Axis Labels */}
          {data.map((d, index) => {
            const y = paddingTop + index * (barHeight + gap);
            const barWidth = (d.value / maxVal) * chartWidth;

            return (
              <g key={index} className="group">
                {/* Repository Name Y-Axis Label */}
                <text
                  x={paddingLeft - 8}
                  y={y + barHeight / 2 + 3}
                  textAnchor="end"
                  fill="#e2e8f0"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                  className="group-hover:fill-[#4ca679] transition-colors duration-150"
                >
                  {d.name.length > 15 ? `${d.name.substring(0, 12)}...` : d.name}
                </text>

                {/* Background Track */}
                <rect
                  x={paddingLeft}
                  y={y}
                  width={chartWidth}
                  height={barHeight}
                  fill="#14181c"
                  rx="2"
                  ry="2"
                  stroke="#222930"
                  strokeWidth="0.5"
                />

                {/* Filled Bar */}
                <rect
                  x={paddingLeft}
                  y={y}
                  width={barWidth}
                  height={barHeight}
                  fill={`url(#${gradientId})`}
                  rx="2"
                  ry="2"
                  stroke={color}
                  strokeWidth="1"
                  style={{ transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}
                />

                {/* Value Label next to the bar */}
                <text
                  x={paddingLeft + barWidth + 6}
                  y={y + barHeight / 2 + 3}
                  fill={color}
                  fontSize="8"
                  fontFamily="monospace"
                  fontWeight="bold"
                  style={{ transition: "x 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}
                >
                  {d.value.toLocaleString()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: DashboardPage,
});

// fallow-ignore-next-line complexity
function DashboardPage() {
  const { user, isAuthenticated, isLoading: isSessionLoading } = useSession();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"views" | "clones" | "stars" | "name">("views");

  // Scroll parent container ref for virtualization
  const parentRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isSessionLoading && !isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isSessionLoading, isAuthenticated, navigate]);

  // Load repositories from server via TanStack Query and Eden Treaty
  const {
    data: repos = [] as RepoSummary[],
    isLoading: isReposLoading,
    refetch: refetchRepos,
  } = useQuery<RepoSummary[]>({
    queryKey: ["repos"],
    // fallow-ignore-next-line complexity
    queryFn: async () => {
      const res = await api.api.repos.get();
      if (res.error) {
        const msg =
          res.error.value && "error" in res.error.value
            ? res.error.value.error
            : "Failed to fetch repositories";
        throw new Error(msg);
      }
      return (res.data as RepoSummary[]) || [];
    },
    enabled: isAuthenticated,
  });

  // Filter and compute comparative bar chart data for repositories
  const topViewsData = useMemo(() => {
    return [...repos]
      .sort((a, b) => b.views - a.views)
      .slice(0, 5)
      .map((r) => ({ name: r.name, value: r.views }));
  }, [repos]);

  const topClonesData = useMemo(() => {
    return [...repos]
      .sort((a, b) => b.clones - a.clones)
      .slice(0, 5)
      .map((r) => ({ name: r.name, value: r.clones }));
  }, [repos]);

  // Database synchronization mutation
  const syncMutation = useMutation({
    mutationFn: async () => {
      const res = await api.api.sync.post();
      if (res.error) {
        const msg =
          res.error.value && "error" in res.error.value ? res.error.value.error : "Sync failed";
        throw new Error(msg);
      }
      return res.data;
    },
    onSuccess: () => {
      refetchRepos();
    },
  });

  const filteredRepos = useMemo(() => {
    return repos
      .filter(
        (repo) =>
          repo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          repo.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      .sort((a, b) => {
        if (sortBy === "name") return a.name.localeCompare(b.name);
        return b[sortBy] - a[sortBy];
      });
  }, [repos, searchTerm, sortBy]);

  // Setup row virtualizer to optimize rendering for high repository counts
  const rowVirtualizer = useVirtualizer({
    count: filteredRepos.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 48,
    overscan: 5,
  });

  if (isSessionLoading || isReposLoading) {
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

  if (!isAuthenticated) return null;

  // Aggregate Calculations
  const totalViews = repos.reduce((acc, r) => acc + r.views, 0);
  const totalClones = repos.reduce((acc, r) => acc + r.clones, 0);
  const totalStars = repos.reduce((acc, r) => acc + r.stars, 0);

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
          onClick={() => syncMutation.mutate()}
          disabled={syncMutation.isPending}
          className="flex items-center self-start md:self-center gap-2 px-4 py-2 border border-[#222930] rounded-sm bg-[#14181c] hover:bg-[#222930] text-xs text-[#e2e8f0] cursor-pointer disabled:opacity-50 font-bold"
        >
          <RotateCw
            size={12}
            className={`${syncMutation.isPending ? "animate-spin text-[#4ca679]" : "text-[#d98d5b]"}`}
          />
          {syncMutation.isPending ? "[SYNCING_GITHUB_API...]" : "[FORCE_DATABASE_SYNC]"}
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
            <span className="text-[10px] text-[#8a9a86]">Aggregated total</span>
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
            <span className="text-[10px] text-[#8a9a86]">Aggregated total</span>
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
            <span className="text-[10px] text-[#8a9a86]">Live star total</span>
          </div>
        </div>
      </div>

      {/* Repository Comparison Section */}
      {repos.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-technical-fade-in">
          <ComparisonChart
            title="REPOSITORY COMPARISON (VIEWS)"
            data={topViewsData}
            color="#4ca679"
            gradientId="compViewsGrad"
          />
          <ComparisonChart
            title="REPOSITORY COMPARISON (CLONES)"
            data={topClonesData}
            color="#d98d5b"
            gradientId="compClonesGrad"
          />
        </div>
      )}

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
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setSortBy(e.target.value as typeof sortBy)
            }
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
        <div className="grid grid-cols-12 px-4 py-2 border-b border-[#222930] bg-[#0d0f11] text-[9px] text-[#8a9a86] font-bold uppercase tracking-wider z-10">
          <div className="col-span-5 sm:col-span-6">Repository info</div>
          <div className="col-span-2 text-right">Stars</div>
          <div className="col-span-2 text-right">Views</div>
          <div className="col-span-2 text-right">Clones</div>
          <div className="col-span-1 text-center"></div>
        </div>

        {/* Repositories Rows with list virtualization */}
        {filteredRepos.length > 0 ? (
          <div
            ref={parentRef}
            className="w-full max-h-[480px] overflow-auto relative scrollbar-thin"
          >
            <div
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                width: "100%",
                position: "relative",
              }}
            >
              {rowVirtualizer.getVirtualItems().map((virtualItem) => {
                const repo = filteredRepos[virtualItem.index];
                return (
                  <div
                    key={virtualItem.key}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: `${virtualItem.size}px`,
                      transform: `translateY(${virtualItem.start}px)`,
                    }}
                    className="grid grid-cols-12 px-4 items-center hover:bg-[#14181c] border-b border-[#222930] border-l-2 border-l-transparent hover:border-l-[#4ca679] transition-all duration-150 pl-[14px]"
                  >
                    <div className="col-span-5 sm:col-span-6 flex flex-col justify-center pr-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/repo/${repo.id}`}
                          className="text-xs font-bold text-[#e2e8f0] hover:text-[#4ca679] hover:underline flex items-center gap-1.5 transition-colors duration-150"
                        >
                          {repo.name}
                        </Link>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-[#4ca679]/10 border border-[#4ca679]/20 text-[#4ca679] text-[8px] font-mono uppercase tracking-wider select-none">
                          <span className="w-1 h-1 rounded-full bg-[#4ca679] animate-pulse" />
                          Active
                        </span>
                      </div>
                      {repo.description && (
                        <span className="text-[10px] text-[#8a9a86] line-clamp-1 leading-normal mt-0.5">
                          {repo.description}
                        </span>
                      )}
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
                        <ChevronRight size={14} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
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

// fallow-ignore-next-line complexity
function RepoDetailPage() {
  const { repoId } = useParams({ from: "/repo/$repoId" });
  const { isAuthenticated, isLoading: isSessionLoading } = useSession();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!isSessionLoading && !isAuthenticated) {
      navigate({ to: "/" });
    }
  }, [isSessionLoading, isAuthenticated, navigate]);

  // 1. Fetch repositories list to resolve repo ID to fullname owner/name
  const { data: repos = [] as RepoSummary[] } = useQuery<RepoSummary[]>({
    queryKey: ["repos"],
    // fallow-ignore-next-line complexity
    queryFn: async () => {
      const res = await api.api.repos.get();
      if (res.error) {
        const msg =
          res.error.value && "error" in res.error.value
            ? res.error.value.error
            : "Failed to fetch repositories";
        throw new Error(msg);
      }
      return (res.data as RepoSummary[]) || [];
    },
    enabled: isAuthenticated,
  });

  const repo = useMemo(() => {
    return repos.find((r) => r.id === repoId);
  }, [repos, repoId]);

  const repoFullName = repo ? `${repo.owner}/${repo.name}` : "";

  // 2. Fetch daily historical records for this specific repo
  interface HistoryPoint {
    date: string;
    views: number;
    clones: number;
    stars: number;
  }

  const { data: history = [] as HistoryPoint[], isLoading: isHistoryLoading } = useQuery<
    HistoryPoint[]
  >({
    queryKey: ["history", repoFullName],
    // fallow-ignore-next-line complexity
    queryFn: async () => {
      const res = await api.api.repos.history.get({
        $query: { repoId: repoFullName },
      });
      if (res.error) {
        const msg =
          res.error.value && "error" in res.error.value
            ? res.error.value.error
            : "Failed to fetch historical trends";
        throw new Error(msg);
      }
      return (res.data as HistoryPoint[]) || [];
    },
    enabled: !!repoFullName,
  });

  // Fallback points for layout when there is no historical data yet
  const chartData = useMemo(() => {
    if (!repo) return [];
    return history.length > 0
      ? history
      : [
          {
            date: new Date().toISOString().substring(0, 10),
            views: 0,
            clones: 0,
            stars: repo.stars,
          },
        ];
  }, [history, repo]);

  // Dynamic Counter Calculations based on history points
  const totalViews = useMemo(() => {
    if (!repo) return 0;
    if (history.length === 0) return repo.views;
    return history.reduce((sum, p) => sum + p.views, 0);
  }, [history, repo]);

  const totalClones = useMemo(() => {
    if (!repo) return 0;
    if (history.length === 0) return repo.clones;
    return history.reduce((sum, p) => sum + p.clones, 0);
  }, [history, repo]);

  // Premium Analytics Insights calculations
  const insights = useMemo(() => {
    if (!repo || history.length === 0) return null;

    const peakViewsPoint = [...history].sort((a, b) => b.views - a.views)[0];
    const peakClonesPoint = [...history].sort((a, b) => b.clones - a.clones)[0];

    const sumViews = history.reduce((sum, p) => sum + p.views, 0);
    const sumClones = history.reduce((sum, p) => sum + p.clones, 0);
    const avgViews = sumViews / history.length;
    const avgClones = sumClones / history.length;

    // Clones-to-views interaction/engagement percentage
    const conversionRatio = sumViews > 0 ? (sumClones / sumViews) * 100 : 0;

    // Star velocity
    const firstPoint = history[0];
    const lastPoint = history[history.length - 1];
    const starGrowth = lastPoint.stars - firstPoint.stars;

    return {
      peakViews: peakViewsPoint.views,
      peakViewsDate: peakViewsPoint.date,
      peakClones: peakClonesPoint.clones,
      peakClonesDate: peakClonesPoint.date,
      avgViews: avgViews.toFixed(1),
      avgClones: avgClones.toFixed(1),
      conversionRatio: conversionRatio.toFixed(1),
      starGrowth,
    };
  }, [history, repo]);

  if (isSessionLoading || isHistoryLoading || !repo) {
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
    <div className="flex-1 flex flex-col p-6 max-w-6xl mx-auto w-full gap-6 animate-technical-fade-in">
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
          <div className="flex items-center gap-2">
            <span className="text-[#8a9a86] text-[10px] tracking-widest uppercase">
              INSIGHTS FOR:
            </span>
            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-sm bg-[#4ca679]/10 border border-[#4ca679]/20 text-[#4ca679] text-[8px] font-mono uppercase tracking-wider select-none">
              <span className="w-1 h-1 rounded-full bg-[#4ca679] animate-pulse" />
              Live Edge Tracking Enabled
            </span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#e2e8f0] tracking-tight flex items-center gap-2 mt-0.5">
            {repo.owner} / <span className="text-[#d98d5b]">{repo.name}</span>
          </h1>
          <p className="text-xs text-[#8a9a86] mt-1.5 leading-relaxed max-w-2xl">
            {repo.description}
          </p>
        </div>
        <div className="flex items-center gap-6 text-xs text-[#e2e8f0]">
          <div className="flex flex-col items-end gap-0.5">
            <span className="text-[10px] text-[#8a9a86]">CURRENT STARS</span>
            <span className="text-lg font-bold text-[#d98d5b] flex items-center gap-1">
              <Star size={14} className="fill-[#d98d5b] stroke-[#d98d5b]" /> {repo.stars}
            </span>
          </div>
        </div>
      </div>

      {/* Analytics Insights Panel */}
      {insights && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-5 border border-[#222930] rounded-sm bg-[#14181c]">
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] text-[#8a9a86] tracking-wider uppercase font-bold">
              DAILY AVERAGES
            </span>
            <span className="text-xs font-bold text-[#e2e8f0]">
              <span className="text-[#4ca679]">{insights.avgViews}</span> views /{" "}
              <span className="text-[#d98d5b]">{insights.avgClones}</span> clones
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] text-[#8a9a86] tracking-wider uppercase font-bold">
              PEAK TRAFFIC DATES
            </span>
            <span className="text-[11px] text-[#e2e8f0] leading-relaxed">
              Views: <span className="font-bold text-[#4ca679]">{insights.peakViews}</span> (
              {insights.peakViewsDate.substring(5)})<br />
              Clones: <span className="font-bold text-[#d98d5b]">{insights.peakClones}</span> (
              {insights.peakClonesDate.substring(5)})
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] text-[#8a9a86] tracking-wider uppercase font-bold">
              ENGAGEMENT RATIO
            </span>
            <span className="text-xs font-bold text-[#d98d5b]">
              {insights.conversionRatio}%{" "}
              <span className="text-[10px] text-[#8a9a86] font-normal">clones/views</span>
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[9px] text-[#8a9a86] tracking-wider uppercase font-bold">
              STAR VELOCITY
            </span>
            <span className="text-xs font-bold text-[#4ca679]">
              +{insights.starGrowth}{" "}
              <span className="text-[10px] text-[#8a9a86] font-normal">stars gained</span>
            </span>
          </div>
        </div>
      )}

      {/* Time Series Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Views Chart */}
        <div className="p-6 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-4 tech-card-jade">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-[10px] text-[#8a9a86] tracking-wider font-bold">
                DAILY TRAFFIC (VIEWS)
              </span>
              <span className="text-xl font-bold text-[#4ca679] mt-0.5">
                {totalViews.toLocaleString()} Total views
              </span>
            </div>
            <Eye size={18} className="text-[#4ca679]" />
          </div>

          <TrafficChart
            data={chartData.map((d) => ({ date: d.date, value: d.views }))}
            lineColor="#4ca679"
            gradientId="viewsGrad"
          />
        </div>

        {/* Clones Chart */}
        <div className="p-6 border border-[#222930] rounded-sm bg-[#14181c] flex flex-col gap-4 tech-card-copper">
          <div className="flex justify-between items-center">
            <div className="flex flex-col">
              <span className="text-[10px] text-[#8a9a86] tracking-wider font-bold">
                DAILY TRAFFIC (CLONES)
              </span>
              <span className="text-xl font-bold text-[#d98d5b] mt-0.5">
                {totalClones.toLocaleString()} Total clones
              </span>
            </div>
            <GitFork size={18} className="text-[#d98d5b]" />
          </div>

          <TrafficChart
            data={chartData.map((d) => ({ date: d.date, value: d.clones }))}
            lineColor="#d98d5b"
            gradientId="clonesGrad"
          />
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 5. Centralized Themed Error Boundary Component
// ============================================================================
function CustomErrorComponent({ error, reset }: { error: any; reset: () => void }) {
  return (
    <div className="min-h-screen bg-[#0d0f11] flex flex-col items-center justify-center p-6 text-center border-t-2 border-[#d98d5b]">
      <div className="max-w-md w-full p-8 rounded-sm bg-[#14181c] border border-[#222930] flex flex-col items-center gap-6">
        <div className="w-12 h-12 rounded-sm bg-[#d98d5b]/10 flex items-center justify-center border border-[#d98d5b]">
          <span className="text-xl text-[#d98d5b] font-mono">!</span>
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-lg font-mono font-semibold text-[#e2e8f0]">SYSTEM_PIPELINE_ERROR</h1>
          <p className="text-xs text-[#8a9a86] font-mono line-clamp-3 leading-relaxed">
            {error?.message || "An unexpected application error occurred."}
          </p>
        </div>
        <div className="flex flex-col gap-3 w-full">
          <button
            onClick={() => reset()}
            className="w-full py-2.5 rounded-sm bg-[#4ca679] hover:bg-opacity-90 active:translate-y-px text-[#0d0f11] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer border-none font-bold"
          >
            Retry Pipeline
          </button>
          <Link
            to="/"
            className="w-full py-2.5 rounded-sm bg-[#222930] hover:bg-opacity-90 active:translate-y-px text-[#e2e8f0] text-xs font-semibold uppercase tracking-wider transition-all text-center border border-none block"
          >
            Return to Base
          </Link>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 6. Centralized Themed Not Found Component
// ============================================================================
function CustomNotFoundComponent() {
  return (
    <div className="min-h-screen bg-[#0d0f11] flex flex-col items-center justify-center p-6 text-center border-t-2 border-[#d98d5b]">
      <div className="max-w-md w-full p-8 rounded-sm bg-[#14181c] border border-[#222930] flex flex-col items-center gap-6">
        <div className="w-12 h-12 rounded-sm bg-[#d98d5b]/10 flex items-center justify-center border border-[#d98d5b]">
          <span className="text-xl text-[#d98d5b] font-mono">?</span>
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="text-lg font-mono font-semibold text-[#e2e8f0]">ROUTE_NOT_FOUND</h1>
          <p className="text-xs text-[#8a9a86] font-mono leading-relaxed">
            The requested technical coordinate does not exist.
          </p>
        </div>
        <div className="w-full">
          <Link
            to="/"
            className="w-full py-2.5 rounded-sm bg-[#4ca679] hover:bg-opacity-90 active:translate-y-px text-[#0d0f11] text-xs font-semibold uppercase tracking-wider transition-all text-center border border-none block font-bold"
          >
            Return to Base
          </Link>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. Mount the Routing Tree & Exports
// ============================================================================
const routeTree = rootRoute.addChildren([indexRoute, dashboardRoute, repoDetailRoute]);

export const router = createRouter({
  routeTree,
  defaultPreload: "intent",
  defaultErrorComponent: CustomErrorComponent,
  defaultNotFoundComponent: CustomNotFoundComponent,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
