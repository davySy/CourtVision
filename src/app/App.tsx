import { useState, useRef, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Line, Area, AreaChart,
} from "recharts";
import {
  LayoutDashboard, BarChart2, LogOut, Video,
  ChevronRight, Target, Activity, Check, X as XIcon, Clock,
  TrendingUp, Play, Film, Zap, ArrowUpRight, Camera, Upload,
  CircleDot, Eye, Award, AlertTriangle, User, Menu,
} from "lucide-react";

type Page = "login" | "dashboard" | "upload" | "report";

// ─── Shot zone data ───────────────────────────────────────────────────────────

const SHOT_ZONES = [
  { label: "Restricted Area",         x: 250, y: 385, makes: 8,  attempts: 10 },
  { label: "Paint Left",              x: 205, y: 340, makes: 5,  attempts: 8  },
  { label: "Paint Right",             x: 295, y: 340, makes: 4,  attempts: 7  },
  { label: "Free Throw",              x: 250, y: 252, makes: 22, attempts: 31 },
  { label: "Low Post Left",           x: 148, y: 388, makes: 3,  attempts: 6  },
  { label: "Low Post Right",          x: 352, y: 388, makes: 3,  attempts: 7  },
  { label: "Mid-Range Left Baseline", x: 95,  y: 390, makes: 4,  attempts: 9  },
  { label: "Mid-Range Right Baseline",x: 405, y: 390, makes: 5,  attempts: 10 },
  { label: "Mid-Range Left Wing",     x: 110, y: 290, makes: 3,  attempts: 8  },
  { label: "Mid-Range Right Wing",    x: 390, y: 290, makes: 5,  attempts: 9  },
  { label: "Mid-Range Top",           x: 250, y: 205, makes: 8,  attempts: 14 },
  { label: "Corner 3 Left",           x: 28,  y: 375, makes: 2,  attempts: 4  },
  { label: "Corner 3 Right",          x: 472, y: 375, makes: 3,  attempts: 5  },
  { label: "Left Wing 3",             x: 68,  y: 258, makes: 1,  attempts: 5  },
  { label: "Right Wing 3",            x: 432, y: 258, makes: 2,  attempts: 4  },
  { label: "Above Break Left",        x: 140, y: 148, makes: 2,  attempts: 6  },
  { label: "Above Break Right",       x: 360, y: 148, makes: 1,  attempts: 3  },
  { label: "Above Break Center",      x: 250, y: 115, makes: 2,  attempts: 5  },
];

function shotColor(makes: number, attempts: number) {
  if (!attempts) return "#4b5563";
  const p = makes / attempts;
  if (p >= 0.60) return "#22c55e";
  if (p >= 0.50) return "#86efac";
  if (p >= 0.42) return "#fbbf24";
  if (p >= 0.33) return "#f97316";
  return "#ef4444";
}

function dotR(attempts: number) {
  const lo = 3, hi = 31, rMin = 8, rMax = 20;
  return rMin + ((Math.min(attempts, hi) - lo) / (hi - lo)) * (rMax - rMin);
}

// ─── Session data ─────────────────────────────────────────────────────────────

const SESSIONS = [
  {
    id: "s1",
    label: "Evening Grind",
    date: "Jun 29, 2026",
    duration: "42 min",
    makes: 67,
    attempts: 98,
    thumbnail: "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=225&fit=crop&auto=format",
    breakdown: [
      { type: "Layups",      makes: 8,  attempts: 10, color: "#ff6b00" },
      { type: "Mid-Range",   makes: 32, attempts: 45, color: "#00b4d8" },
      { type: "3-Pointers",  makes: 5,  attempts: 12, color: "#06d6a0" },
      { type: "Free Throws", makes: 22, attempts: 31, color: "#ffd60a" },
    ],
    shotZones: SHOT_ZONES,
    timeline: [
      { min: 1,  result: "make", type: "Layup"      },
      { min: 2,  result: "miss", type: "3PT"        },
      { min: 3,  result: "make", type: "Mid-Range"  },
      { min: 5,  result: "make", type: "Mid-Range"  },
      { min: 6,  result: "miss", type: "Layup"      },
      { min: 7,  result: "make", type: "Free Throw" },
      { min: 8,  result: "make", type: "Free Throw" },
      { min: 10, result: "miss", type: "3PT"        },
      { min: 12, result: "make", type: "Layup"      },
      { min: 14, result: "make", type: "Mid-Range"  },
      { min: 15, result: "miss", type: "Mid-Range"  },
      { min: 17, result: "make", type: "3PT"        },
      { min: 19, result: "make", type: "Free Throw" },
      { min: 21, result: "miss", type: "Free Throw" },
      { min: 23, result: "make", type: "Layup"      },
      { min: 25, result: "make", type: "Mid-Range"  },
      { min: 27, result: "make", type: "Mid-Range"  },
      { min: 29, result: "miss", type: "3PT"        },
      { min: 31, result: "make", type: "Mid-Range"  },
      { min: 33, result: "make", type: "Free Throw" },
    ],
    momentumData: [
      { min: 5,  fg: 60 }, { min: 10, fg: 55 }, { min: 15, fg: 70 },
      { min: 20, fg: 65 }, { min: 25, fg: 72 }, { min: 30, fg: 68 },
      { min: 35, fg: 74 }, { min: 40, fg: 71 },
    ],
  },
  {
    id: "s2",
    label: "Morning Drills",
    date: "Jun 27, 2026",
    duration: "35 min",
    makes: 54,
    attempts: 80,
    thumbnail: "https://images.unsplash.com/photo-1574623452334-1e0ac2b3ccb4?w=400&h=225&fit=crop&auto=format",
    breakdown: [
      { type: "Layups",      makes: 12, attempts: 15, color: "#ff6b00" },
      { type: "Mid-Range",   makes: 18, attempts: 28, color: "#00b4d8" },
      { type: "3-Pointers",  makes: 9,  attempts: 22, color: "#06d6a0" },
      { type: "Free Throws", makes: 15, attempts: 15, color: "#ffd60a" },
    ],
    shotZones: SHOT_ZONES.map((z) => ({ ...z, makes: Math.max(0, z.makes - 1), attempts: z.attempts })),
    timeline: [],
    momentumData: [],
  },
  {
    id: "s3",
    label: "Full Practice",
    date: "Jun 24, 2026",
    duration: "58 min",
    makes: 89,
    attempts: 130,
    thumbnail: "https://images.unsplash.com/photo-1504450758481-7338eba7524a?w=400&h=225&fit=crop&auto=format",
    breakdown: [
      { type: "Layups",      makes: 19, attempts: 22, color: "#ff6b00" },
      { type: "Mid-Range",   makes: 40, attempts: 58, color: "#00b4d8" },
      { type: "3-Pointers",  makes: 12, attempts: 30, color: "#06d6a0" },
      { type: "Free Throws", makes: 18, attempts: 20, color: "#ffd60a" },
    ],
    shotZones: SHOT_ZONES.map((z) => ({ ...z, makes: z.makes + 2, attempts: z.attempts + 4 })),
    timeline: [],
    momentumData: [],
  },
];

const TREND_DATA = [
  { session: "Jun 15", fg: 58, three: 32, ft: 78 },
  { session: "Jun 18", fg: 62, three: 36, ft: 82 },
  { session: "Jun 21", fg: 59, three: 30, ft: 79 },
  { session: "Jun 24", fg: 68, three: 40, ft: 90 },
  { session: "Jun 27", fg: 67, three: 41, ft: 100 },
  { session: "Jun 29", fg: 68, three: 42, ft: 71 },
];

// ─── Utility ──────────────────────────────────────────────────────────────────

function pct(makes: number, attempts: number) {
  if (!attempts) return "—";
  return Math.round((makes / attempts) * 100) + "%";
}
function pctNum(makes: number, attempts: number) {
  if (!attempts) return 0;
  return Math.round((makes / attempts) * 100);
}

// ─── Shot Chart ───────────────────────────────────────────────────────────────

type Zone = typeof SHOT_ZONES[number];

function ShotChart({ zones }: { zones: Zone[] }) {
  const [hovered, setHovered] = useState<Zone | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  function handleMouseMove(e: React.MouseEvent, zone: Zone) {
    setHovered(zone);
    const rect = svgRef.current?.getBoundingClientRect();
    if (rect) {
      setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  }

  // 3pt arc endpoints: center (250, 400), r=210
  // At x=50: y = 400 - sqrt(210² - 200²) = 400 - sqrt(44100-40000) = 400 - sqrt(4100) ≈ 400 - 64 = 336
  const arcY = Math.round(400 - Math.sqrt(210 * 210 - 200 * 200));

  return (
    <div className="flex flex-col lg:flex-row gap-6 items-start">
      {/* Court */}
      <div className="relative flex-1 min-w-0">
        <svg
          ref={svgRef}
          viewBox="0 0 500 460"
          className="w-full max-w-lg mx-auto block"
          style={{ background: "transparent" }}
        >
          <defs>
            <filter id="dot-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <radialGradient id="court-grad" cx="50%" cy="70%" r="60%">
              <stop offset="0%" stopColor="#14202e" />
              <stop offset="100%" stopColor="#0a1018" />
            </radialGradient>
          </defs>

          {/* Court surface */}
          <rect x="0" y="0" width="500" height="460" rx="6" fill="url(#court-grad)" />

          {/* Half-court line */}
          <line x1="0" y1="20" x2="500" y2="20" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" />

          {/* Court boundary */}
          <rect x="1" y="1" width="498" height="458" rx="5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />

          {/* Paint (lane) */}
          <rect x="165" y="250" width="170" height="190" fill="rgba(255,107,0,0.05)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />

          {/* Lane inner lines (lane space marks) */}
          {[270, 300, 330, 360].map((y) => (
            <g key={y}>
              <line x1="165" y1={y} x2="155" y2={y} stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
              <line x1="335" y1={y} x2="345" y2={y} stroke="rgba(255,255,255,0.12)" strokeWidth="1.2" />
            </g>
          ))}

          {/* Free throw circle - top (solid) */}
          <path
            d={`M 165,250 A 85,85 0 0,1 335,250`}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.5"
          />
          {/* Free throw circle - bottom (dashed) */}
          <path
            d={`M 165,250 A 85,85 0 0,0 335,250`}
            fill="none"
            stroke="rgba(255,255,255,0.10)"
            strokeWidth="1.5"
            strokeDasharray="7 5"
          />

          {/* Restricted area arc */}
          <path
            d="M 226,440 A 24,24 0 0,1 274,440"
            fill="none"
            stroke="rgba(255,255,255,0.20)"
            strokeWidth="1.5"
          />

          {/* 3pt line - left corner */}
          <line x1="50" y1="440" x2="50" y2={arcY} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          {/* 3pt line - right corner */}
          <line x1="450" y1="440" x2="450" y2={arcY} stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
          {/* 3pt arc */}
          <path
            d={`M 50,${arcY} A 210,210 0 0,1 450,${arcY}`}
            fill="none"
            stroke="rgba(255,255,255,0.18)"
            strokeWidth="1.5"
          />

          {/* Basket */}
          <line x1="222" y1="432" x2="278" y2="432" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          <line x1="250" y1="410" x2="250" y2="432" stroke="rgba(255,255,255,0.15)" strokeWidth="1.2" />
          <circle cx="250" cy="400" r="11" fill="none" stroke="#ff6b00" strokeWidth="2" opacity="0.7" />
          <circle cx="250" cy="400" r="3" fill="#ff6b00" opacity="0.5" />

          {/* Center court half-circle */}
          <path
            d="M 165,20 A 85,85 0 0,0 335,20"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="1.5"
          />

          {/* Shot dots */}
          {zones.map((zone, i) => {
            const r = dotR(zone.attempts);
            const color = shotColor(zone.makes, zone.attempts);
            const isHov = hovered?.label === zone.label;
            return (
              <g key={i} style={{ cursor: "pointer" }}>
                {/* Glow ring on hover */}
                {isHov && (
                  <circle
                    cx={zone.x}
                    cy={zone.y}
                    r={r + 6}
                    fill="none"
                    stroke={color}
                    strokeWidth="1.5"
                    opacity="0.5"
                  />
                )}
                <circle
                  cx={zone.x}
                  cy={zone.y}
                  r={r}
                  fill={color}
                  opacity={isHov ? 1 : 0.82}
                  filter="url(#dot-glow)"
                  onMouseMove={(e) => handleMouseMove(e, zone)}
                  onMouseLeave={() => setHovered(null)}
                />
                {/* Attempt count label inside large dots */}
                {r >= 13 && (
                  <text
                    x={zone.x}
                    y={zone.y + 4}
                    textAnchor="middle"
                    fill="rgba(0,0,0,0.75)"
                    fontSize="10"
                    fontWeight="700"
                    fontFamily="'DM Mono', monospace"
                    style={{ pointerEvents: "none" }}
                  >
                    {zone.attempts}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {hovered && (
          <div
            className="absolute pointer-events-none z-20 bg-card border border-border rounded px-3 py-2 text-xs shadow-lg"
            style={{
              left: Math.min(tooltipPos.x + 12, 320),
              top: tooltipPos.y - 60,
              fontFamily: "'DM Mono', monospace",
              minWidth: 150,
            }}
          >
            <div className="text-foreground font-medium mb-1.5">{hovered.label}</div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">FG%</span>
              <span style={{ color: shotColor(hovered.makes, hovered.attempts) }} className="font-bold">
                {pct(hovered.makes, hovered.attempts)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">Makes</span>
              <span className="text-foreground">{hovered.makes}/{hovered.attempts}</span>
            </div>
          </div>
        )}
      </div>

      {/* Legend + zone table */}
      <div className="w-full lg:w-64 shrink-0 space-y-5">
        {/* Color legend */}
        <div className="bg-card border border-border rounded p-4">
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
            FG% Legend
          </p>
          <div className="space-y-2">
            {[
              { label: "≥ 60%", color: "#22c55e" },
              { label: "50 – 59%", color: "#86efac" },
              { label: "42 – 49%", color: "#fbbf24" },
              { label: "33 – 41%", color: "#f97316" },
              { label: "< 33%", color: "#ef4444" },
            ].map(({ label, color }) => (
              <div key={label} className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                <span className="text-foreground text-xs">{label}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border mt-3 pt-3">
            <p className="text-muted-foreground text-xs uppercase tracking-widest mb-2" style={{ fontFamily: "'DM Mono', monospace" }}>
              Dot Size
            </p>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Larger dots = more shot attempts from that zone.
            </p>
          </div>
        </div>

        {/* Zone breakdown list */}
        <div className="bg-card border border-border rounded p-4">
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
            Zone Breakdown
          </p>
          <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
            {[...zones]
              .sort((a, b) => b.attempts - a.attempts)
              .map((z) => (
                <div
                  key={z.label}
                  className={`flex items-center gap-2 py-1 rounded px-1.5 transition-colors ${hovered?.label === z.label ? "bg-secondary" : ""}`}
                >
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: shotColor(z.makes, z.attempts) }} />
                  <span className="text-xs text-foreground flex-1 truncate">{z.label}</span>
                  <span className="text-xs shrink-0" style={{ color: shotColor(z.makes, z.attempts), fontFamily: "'DM Mono', monospace" }}>
                    {pct(z.makes, z.attempts)}
                  </span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Shell ────────────────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "upload",    label: "Upload",    icon: Upload           },
  { id: "report",    label: "Reports",   icon: BarChart2        },
];

function Shell({ page, onNavigate, children }: {
  page: Page; onNavigate: (p: Page) => void; children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-background overflow-hidden" style={{ fontFamily: "'Barlow', sans-serif" }}>
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 w-56 flex flex-col border-r border-border bg-sidebar
          transition-transform duration-200
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:relative lg:translate-x-0
        `}
      >
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
          <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
            <CircleDot size={15} className="text-white" />
          </div>
          <span
            className="text-foreground text-base tracking-wide uppercase"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, letterSpacing: "0.08em" }}
          >
            CourtVision
          </span>
        </div>

        <nav className="flex-1 px-3 py-5 space-y-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = page === id;
            return (
              <button
                key={id}
                onClick={() => { onNavigate(id as Page); setMobileOpen(false); }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-colors
                  ${active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"}
                `}
              >
                <Icon size={16} />
                <span>{label}</span>
                {active && <ChevronRight size={13} className="ml-auto opacity-60" />}
              </button>
            );
          })}
        </nav>

        <div className="px-3 py-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded text-sm text-muted-foreground">
            <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
              <User size={14} className="text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-foreground text-xs font-medium truncate">Marcus Ellis</div>
              <div className="text-muted-foreground text-xs truncate">Guard · #23</div>
            </div>
          </div>
          <button
            onClick={() => onNavigate("login")}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors mt-0.5"
          >
            <LogOut size={16} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-sidebar shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-muted-foreground">
            <Menu size={20} />
          </button>
          <span
            className="text-foreground text-sm uppercase tracking-widest"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}
          >
            CourtVision
          </span>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setLoading(false); onLogin(); }, 1000);
  }

  return (
    <div className="min-h-screen flex" style={{ fontFamily: "'Barlow', sans-serif" }}>
      <div className="hidden lg:flex lg:w-[55%] relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1546519638-68e109498ffc?w=1200&h=900&fit=crop&auto=format"
          alt="Basketball player on court"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
              <CircleDot size={16} className="text-white" />
            </div>
            <span
              className="text-white text-lg uppercase tracking-widest"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}
            >
              CourtVision
            </span>
          </div>
          <div>
            <p className="text-white/50 text-xs uppercase tracking-widest mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
              AI-Powered Analytics
            </p>
            <h1
              className="text-white leading-none mb-5"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "clamp(2.5rem, 5vw, 4rem)" }}
            >
              Track every<br />
              <span className="text-primary">shot</span> you take.
            </h1>
            <p className="text-white/60 text-base max-w-sm leading-relaxed">
              Upload your game footage and let CourtVision automatically detect and
              record your shooting stats — layups, mid-range, and beyond.
            </p>
            <div className="flex gap-8 mt-10">
              {[["98%", "Detection Accuracy"], ["12K+", "Shots Analyzed"], ["500+", "Players"]].map(([val, label]) => (
                <div key={label}>
                  <div className="text-primary text-2xl leading-none" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800 }}>
                    {val}
                  </div>
                  <div className="text-white/40 text-xs mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 bg-background flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-7 h-7 rounded bg-primary flex items-center justify-center">
              <CircleDot size={14} className="text-white" />
            </div>
            <span className="text-foreground text-base uppercase tracking-widest" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
              CourtVision
            </span>
          </div>
          <div className="mb-8">
            <h2 className="text-foreground mb-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700, fontSize: "1.75rem" }}>
              Welcome back
            </h2>
            <p className="text-muted-foreground text-sm">Sign in to your account to continue</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider" style={{ fontFamily: "'DM Mono', monospace" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="marcus@example.com"
                className="w-full bg-secondary border border-border rounded px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-muted-foreground mb-1.5 uppercase tracking-wider" style={{ fontFamily: "'DM Mono', monospace" }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-secondary border border-border rounded px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:border-primary/60 focus:ring-1 focus:ring-primary/30 transition-colors"
              />
            </div>
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-muted-foreground cursor-pointer">
                <input type="checkbox" className="rounded border-border accent-primary" />
                Remember me
              </label>
              <button type="button" className="text-primary hover:text-primary/80 transition-colors">
                Forgot password?
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-white rounded py-2.5 text-sm font-medium transition-colors disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : "Sign in"}
            </button>
          </form>
          <p className="text-center text-xs text-muted-foreground mt-6">
            No account?{" "}
            <button className="text-primary hover:text-primary/80 transition-colors">Request access</button>
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, trend, color = "text-foreground" }: {
  label: string; value: string; sub?: string; trend?: { val: string; up: boolean }; color?: string;
}) {
  return (
    <div className="bg-card border border-border rounded p-5 flex flex-col gap-3">
      <span className="text-muted-foreground text-xs uppercase tracking-widest" style={{ fontFamily: "'DM Mono', monospace" }}>
        {label}
      </span>
      <div className={`text-4xl leading-none font-bold ${color}`} style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800 }}>
        {value}
      </div>
      <div className="flex items-center justify-between">
        {sub && <span className="text-muted-foreground text-xs">{sub}</span>}
        {trend && (
          <span className={`flex items-center gap-0.5 text-xs font-medium ${trend.up ? "text-emerald-400" : "text-rose-400"}`}>
            <ArrowUpRight size={12} className={trend.up ? "" : "rotate-90"} />
            {trend.val}
          </span>
        )}
      </div>
    </div>
  );
}

function DashboardPage({ onNavigate, onSelectSession }: {
  onNavigate: (p: Page) => void; onSelectSession: (id: string) => void;
}) {
  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'DM Mono', monospace" }}>
            Good evening
          </p>
          <h1 className="text-foreground leading-tight" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "2rem" }}>
            Marcus Ellis
          </h1>
        </div>
        <button
          onClick={() => onNavigate("upload")}
          className="shrink-0 flex items-center gap-2 bg-primary hover:bg-primary/90 text-white rounded px-4 py-2.5 text-sm font-medium transition-colors"
        >
          <Upload size={15} />
          New Session
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Sessions"  value="18"  sub="Last 30 days" trend={{ val: "+3",  up: true  }} />
        <StatCard label="FG%"       value="68%" sub="Season avg"   trend={{ val: "+4%", up: true  }} color="text-primary" />
        <StatCard label="3PT%"      value="42%" sub="Season avg"   trend={{ val: "+7%", up: true  }} color="text-[#06d6a0]" />
        <StatCard label="FT%"       value="84%" sub="Season avg"   trend={{ val: "-2%", up: false }} color="text-[#ffd60a]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        <div className="bg-card border border-border rounded p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-foreground text-sm font-semibold">Shooting Trend</h2>
              <p className="text-muted-foreground text-xs mt-0.5">Last 6 sessions</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary inline-block" />FG%</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#06d6a0] inline-block" />3PT%</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#ffd60a] inline-block" />FT%</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={TREND_DATA} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gFG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#ff6b00" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#ff6b00" stopOpacity={0}   />
                </linearGradient>
                <linearGradient id="g3PT" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#06d6a0" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#06d6a0" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="session" tick={{ fill: "#6b7592", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7592", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} domain={[20, 100]} />
              <Tooltip
                contentStyle={{ background: "#0e1118", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 4, fontSize: 12 }}
                labelStyle={{ color: "#6b7592", marginBottom: 4 }}
                itemStyle={{ color: "#e6eaf4" }}
                formatter={(v: number) => [`${v}%`, ""]}
              />
              <Area type="monotone" dataKey="fg"    stroke="#ff6b00" strokeWidth={2} fill="url(#gFG)"   dot={false} />
              <Area type="monotone" dataKey="three" stroke="#06d6a0" strokeWidth={2} fill="url(#g3PT)"  dot={false} />
              <Line type="monotone" dataKey="ft"    stroke="#ffd60a" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-foreground text-sm font-semibold">Recent Sessions</h2>
            <button onClick={() => onNavigate("report")} className="text-primary text-xs hover:text-primary/80 transition-colors">
              View all
            </button>
          </div>
          <div className="space-y-2 flex-1">
            {SESSIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => { onSelectSession(s.id); onNavigate("report"); }}
                className="w-full flex items-center gap-3 p-3 rounded hover:bg-secondary transition-colors group text-left"
              >
                <div className="w-10 h-10 rounded overflow-hidden bg-secondary shrink-0">
                  <img src={s.thumbnail} alt={s.label} className="w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-foreground text-sm font-medium truncate">{s.label}</div>
                  <div className="text-muted-foreground text-xs mt-0.5 flex items-center gap-1.5">
                    <Clock size={10} />
                    {s.date} · {s.duration}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-primary text-lg leading-none" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
                    {pct(s.makes, s.attempts)}
                  </div>
                  <div className="text-muted-foreground text-xs mt-0.5" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {s.makes}/{s.attempts}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded p-5">
        <h2 className="text-foreground text-sm font-semibold mb-5">Season Shot Breakdown</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { type: "Layups",      makes: 39, attempts: 47,  color: "#ff6b00" },
            { type: "Mid-Range",   makes: 90, attempts: 128, color: "#00b4d8" },
            { type: "3-Pointers",  makes: 26, attempts: 64,  color: "#06d6a0" },
            { type: "Free Throws", makes: 55, attempts: 67,  color: "#ffd60a" },
          ].map((item) => {
            const p = pctNum(item.makes, item.attempts);
            return (
              <div key={item.type}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-muted-foreground text-xs" style={{ fontFamily: "'DM Mono', monospace" }}>{item.type}</span>
                  <span className="text-xs font-medium" style={{ color: item.color, fontFamily: "'Barlow Condensed', sans-serif" }}>{p}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${p}%`, backgroundColor: item.color }} />
                </div>
                <div className="text-muted-foreground text-xs mt-1.5" style={{ fontFamily: "'DM Mono', monospace" }}>{item.makes}/{item.attempts}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Upload ───────────────────────────────────────────────────────────────────

type UploadState = "idle" | "dragging" | "selected" | "analyzing" | "done";

function UploadPage({ onNavigate, onSelectSession }: {
  onNavigate: (p: Page) => void; onSelectSession: (id: string) => void;
}) {
  const [state, setState] = useState<UploadState>("idle");
  const [fileName, setFileName] = useState("");
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<"recorded" | "live">("recorded");
  const [trackTypes, setTrackTypes] = useState({ layups: true, midRange: true, threePointers: true, freeThrows: true });
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => { setFileName(file.name); setState("selected"); };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setState("idle");
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const startAnalysis = () => {
    setState("analyzing"); setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { clearInterval(interval); setState("done"); return 100; }
        return p + Math.random() * 8 + 2;
      });
    }, 180);
  };

  const STEPS = ["Detecting court bounds", "Tracking player movement", "Identifying shot attempts", "Classifying shot types", "Logging makes & misses"];
  const stepIndex = Math.floor((progress / 100) * STEPS.length);

  if (state === "done") {
    return (
      <div className="flex flex-col items-center justify-center min-h-full p-8">
        <div className="w-16 h-16 rounded-full bg-emerald-400/10 flex items-center justify-center mb-5">
          <Check size={28} className="text-emerald-400" />
        </div>
        <h2 className="text-foreground text-2xl mb-2" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
          Analysis Complete
        </h2>
        <p className="text-muted-foreground text-sm mb-8">Your session has been processed and stats are ready to view.</p>
        <div className="flex gap-3">
          <button
            onClick={() => { onSelectSession("s1"); onNavigate("report"); }}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white rounded px-5 py-2.5 text-sm font-medium transition-colors"
          >
            <BarChart2 size={15} />
            View Report
          </button>
          <button
            onClick={() => setState("idle")}
            className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground rounded px-5 py-2.5 text-sm font-medium transition-colors border border-border"
          >
            Upload Another
          </button>
        </div>
      </div>
    );
  }

  if (state === "analyzing") {
    return (
      <div className="flex flex-col items-center justify-center min-h-full p-8">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
              <Zap size={24} className="text-primary" />
            </div>
            <h2 className="text-foreground text-2xl mb-1" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 700 }}>
              Analyzing footage
            </h2>
            <p className="text-muted-foreground text-sm">{fileName}</p>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-2 text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>
              <span>{STEPS[Math.min(stepIndex, STEPS.length - 1)]}</span>
              <span>{Math.round(Math.min(progress, 100))}%</span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${Math.min(progress, 100)}%` }} />
            </div>
          </div>
          <div className="space-y-2">
            {STEPS.map((step, i) => (
              <div key={step} className="flex items-center gap-3 text-sm">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${i < stepIndex ? "bg-emerald-400/15" : i === stepIndex ? "bg-primary/15" : "bg-secondary"}`}>
                  {i < stepIndex ? <Check size={11} className="text-emerald-400" />
                    : i === stepIndex ? <div className="w-2 h-2 rounded-full bg-primary animate-ping" />
                    : <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/30" />}
                </div>
                <span className={i <= stepIndex ? "text-foreground" : "text-muted-foreground"}>{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'DM Mono', monospace" }}>
          New session
        </p>
        <h1 className="text-foreground" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "2rem" }}>
          Upload Footage
        </h1>
      </div>

      <div className="flex rounded overflow-hidden border border-border w-fit">
        {(["recorded", "live"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${mode === m ? "bg-primary text-white" : "bg-card text-muted-foreground hover:text-foreground"}`}
          >
            {m === "recorded" ? <Film size={14} /> : <Camera size={14} />}
            {m === "recorded" ? "Recorded Video" : "Live Camera"}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1fr_280px] gap-5">
        <div>
          {mode === "live" ? (
            <div className="border-2 border-dashed border-border rounded-lg p-12 flex flex-col items-center justify-center gap-4 bg-card min-h-[300px]">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                <Camera size={24} className="text-primary" />
              </div>
              <div className="text-center">
                <h3 className="text-foreground font-semibold mb-1">Start Live Session</h3>
                <p className="text-muted-foreground text-sm max-w-xs">Connect a camera and CourtVision will track your shots in real time.</p>
              </div>
              <button className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white rounded px-5 py-2.5 text-sm font-medium transition-colors">
                <Play size={14} />
                Launch Camera
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setState("dragging"); }}
              onDragLeave={() => setState(state === "dragging" ? "idle" : state)}
              onDrop={onDrop}
              onClick={() => fileRef.current?.click()}
              className={`
                border-2 border-dashed rounded-lg p-12 flex flex-col items-center justify-center gap-4 cursor-pointer transition-colors min-h-[300px]
                ${state === "dragging" ? "border-primary bg-primary/5"
                  : state === "selected" ? "border-emerald-500/50 bg-emerald-400/5"
                  : "border-border bg-card hover:border-primary/40 hover:bg-primary/5"}
              `}
            >
              <input
                ref={fileRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
              />
              {state === "selected" ? (
                <>
                  <div className="w-14 h-14 rounded-full bg-emerald-400/10 flex items-center justify-center">
                    <Check size={24} className="text-emerald-400" />
                  </div>
                  <div className="text-center">
                    <h3 className="text-foreground font-semibold mb-1 truncate max-w-xs">{fileName}</h3>
                    <p className="text-muted-foreground text-sm">Ready to analyze</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); setState("idle"); setFileName(""); }} className="text-muted-foreground hover:text-foreground text-xs flex items-center gap-1 transition-colors">
                    <XIcon size={12} /> Remove
                  </button>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center">
                    <Upload size={24} className={state === "dragging" ? "text-primary" : "text-muted-foreground"} />
                  </div>
                  <div className="text-center">
                    <h3 className="text-foreground font-semibold mb-1">{state === "dragging" ? "Drop to upload" : "Drag & drop video here"}</h3>
                    <p className="text-muted-foreground text-sm">or click to browse · MP4, MOV, AVI</p>
                  </div>
                </>
              )}
            </div>
          )}
          {state === "selected" && mode === "recorded" && (
            <button
              onClick={startAnalysis}
              className="w-full mt-4 flex items-center justify-center gap-2 bg-primary hover:bg-primary/90 text-white rounded py-3 text-sm font-medium transition-colors"
            >
              <Zap size={15} />
              Analyze Video
            </button>
          )}
        </div>

        <div className="bg-card border border-border rounded p-5 space-y-5 h-fit">
          <h3 className="text-foreground text-sm font-semibold">Detection Settings</h3>
          <div>
            <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>
              Track Shot Types
            </p>
            <div className="space-y-2.5">
              {([["layups", "Layups"], ["midRange", "Mid-Range"], ["threePointers", "3-Pointers"], ["freeThrows", "Free Throws"]] as const).map(([key, label]) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer group">
                  <div
                    onClick={() => setTrackTypes((t) => ({ ...t, [key]: !t[key] }))}
                    className={`w-8 h-4 rounded-full transition-colors relative ${trackTypes[key] ? "bg-primary" : "bg-secondary"}`}
                  >
                    <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${trackTypes[key] ? "left-4" : "left-0.5"}`} />
                  </div>
                  <span className="text-sm text-foreground">{label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="border-t border-border pt-5">
            <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3" style={{ fontFamily: "'DM Mono', monospace" }}>Player Detection</p>
            <div className="space-y-2">
              {["Auto-detect primary player", "Track jersey number"].map((opt) => (
                <label key={opt} className="flex items-center gap-3 cursor-pointer text-sm text-foreground">
                  <input type="checkbox" defaultChecked className="accent-primary rounded" />
                  {opt}
                </label>
              ))}
            </div>
          </div>
          <div className="bg-secondary/50 rounded p-3 flex gap-2.5">
            <AlertTriangle size={14} className="text-primary shrink-0 mt-0.5" />
            <p className="text-muted-foreground text-xs leading-relaxed">
              Best results with steady, wide-angle footage that captures the full court.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Report ───────────────────────────────────────────────────────────────────

type ReportTab = "overview" | "shot-chart" | "timeline";

function ReportPage({ sessionId }: { sessionId: string }) {
  const session = SESSIONS.find((s) => s.id === sessionId) ?? SESSIONS[0];
  const [activeTab, setActiveTab] = useState<ReportTab>("overview");

  const pieData = session.breakdown.map((b) => ({ name: b.type, value: b.attempts, color: b.color }));

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "'DM Mono', monospace" }}>
            Session Report
          </p>
          <h1 className="text-foreground leading-tight" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "2rem" }}>
            {session.label}
          </h1>
          <div className="flex items-center gap-3 mt-1.5 text-muted-foreground text-xs" style={{ fontFamily: "'DM Mono', monospace" }}>
            <span className="flex items-center gap-1"><Clock size={11} />{session.date}</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Activity size={11} />{session.duration}</span>
            <span>·</span>
            <span className="flex items-center gap-1"><Video size={11} />Recorded</span>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-secondary hover:bg-secondary/80 text-foreground rounded px-4 py-2 text-sm border border-border transition-colors">
          <Eye size={14} />
          Export
        </button>
      </div>

      {/* Overall hero */}
      <div className="bg-card border border-border rounded p-6 flex flex-wrap gap-8 items-center">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-2" style={{ fontFamily: "'DM Mono', monospace" }}>Overall FG%</p>
          <div className="text-primary leading-none" style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 800, fontSize: "5rem" }}>
            {pct(session.makes, session.attempts)}
          </div>
          <p className="text-muted-foreground text-sm mt-1" style={{ fontFamily: "'DM Mono', monospace" }}>
            {session.makes} makes / {session.attempts} attempts
          </p>
        </div>
        <div className="flex-1 min-w-0 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {session.breakdown.map((b) => {
            const p = pctNum(b.makes, b.attempts);
            return (
              <div key={b.type} className="flex flex-col items-center gap-2">
                <div className="relative w-14 h-14">
                  <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                    <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                    <circle cx="28" cy="28" r="22" fill="none" stroke={b.color} strokeWidth="5"
                      strokeDasharray={`${(p / 100) * 138.2} 138.2`} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-bold" style={{ color: b.color, fontFamily: "'Barlow Condensed', sans-serif" }}>
                    {p}%
                  </span>
                </div>
                <div className="text-center">
                  <div className="text-foreground text-xs font-medium">{b.type}</div>
                  <div className="text-muted-foreground text-xs" style={{ fontFamily: "'DM Mono', monospace" }}>{b.makes}/{b.attempts}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-border">
        {(["overview", "shot-chart", "timeline"] as ReportTab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm transition-colors border-b-2 -mb-px capitalize ${activeTab === tab ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            {tab === "shot-chart" ? "Shot Chart" : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab === "overview" && (
        <div className="grid lg:grid-cols-[1fr_1fr] gap-5">
          <div className="bg-card border border-border rounded p-5">
            <h3 className="text-foreground text-sm font-semibold mb-4">Makes vs. Misses by Type</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={session.breakdown} margin={{ top: 0, right: 0, left: -20, bottom: 0 }} barGap={3}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="type" tick={{ fill: "#6b7592", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7592", fontSize: 10, fontFamily: "'DM Mono'" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "#0e1118", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 4, fontSize: 11, fontFamily: "'DM Mono'" }}
                  labelStyle={{ color: "#6b7592" }}
                  itemStyle={{ color: "#e6eaf4" }}
                />
                <Bar dataKey="makes"    name="Makes"    fill="#ff6b00"              radius={[2, 2, 0, 0]} />
                <Bar dataKey="attempts" name="Attempts" fill="rgba(255,255,255,0.08)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-card border border-border rounded p-5">
            <h3 className="text-foreground text-sm font-semibold mb-4">Shot Attempt Distribution</h3>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" strokeWidth={0}>
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2.5 flex-1">
                {session.breakdown.map((b) => (
                  <div key={b.type} className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                    <span className="text-sm text-foreground flex-1">{b.type}</span>
                    <span className="text-xs text-muted-foreground" style={{ fontFamily: "'DM Mono', monospace" }}>{b.attempts}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded p-5 lg:col-span-2">
            <h3 className="text-foreground text-sm font-semibold mb-4 flex items-center gap-2">
              <Award size={15} className="text-primary" />
              AI Insights
            </h3>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                {
                  icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-400/10", title: "Strongest zone",
                  body: `Layups at ${pct(session.breakdown[0].makes, session.breakdown[0].attempts)} — your highest efficiency shot this session.`,
                },
                {
                  icon: Target, color: "text-[#ffd60a]", bg: "bg-[#ffd60a]/10", title: "Focus area",
                  body: `3-pointers at ${pct(session.breakdown[2].makes, session.breakdown[2].attempts)} — below your season average of 42%.`,
                },
                {
                  icon: Zap, color: "text-primary", bg: "bg-primary/10", title: "Momentum peak",
                  body: "Shooting efficiency increased in the second half of the session — finish strong.",
                },
              ].map(({ icon: Icon, color, bg, title, body }) => (
                <div key={title} className="bg-secondary/50 rounded p-4 flex gap-3">
                  <div className={`w-8 h-8 rounded ${bg} flex items-center justify-center shrink-0`}>
                    <Icon size={15} className={color} />
                  </div>
                  <div>
                    <div className="text-foreground text-sm font-semibold mb-1">{title}</div>
                    <div className="text-muted-foreground text-xs leading-relaxed">{body}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Shot Chart tab */}
      {activeTab === "shot-chart" && (
        <div className="bg-card border border-border rounded p-5 lg:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-foreground text-sm font-semibold">Shot Chart</h3>
              <p className="text-muted-foreground text-xs mt-0.5">
                Dot size = attempts · Color = FG% efficiency · Hover for zone details
              </p>
            </div>
          </div>
          <ShotChart zones={session.shotZones} />
        </div>
      )}

      {/* Timeline tab */}
      {activeTab === "timeline" && (
        <div className="bg-card border border-border rounded p-5">
          <h3 className="text-foreground text-sm font-semibold mb-4">Shot-by-Shot Timeline</h3>
          {session.timeline.length === 0 ? (
            <div className="text-center text-muted-foreground text-sm py-12">Timeline not available for this session.</div>
          ) : (
            <div className="space-y-1.5">
              {session.timeline.map((shot, i) => (
                <div key={i} className="flex items-center gap-4 py-2.5 border-b border-border last:border-0">
                  <span className="text-muted-foreground w-10 shrink-0 text-xs" style={{ fontFamily: "'DM Mono', monospace" }}>
                    {shot.min}:00
                  </span>
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${shot.result === "make" ? "bg-emerald-400/10" : "bg-rose-400/10"}`}>
                    {shot.result === "make" ? <Check size={12} className="text-emerald-400" /> : <XIcon size={12} className="text-rose-400" />}
                  </div>
                  <span className="text-sm text-foreground">{shot.type}</span>
                  <span className={`ml-auto text-xs font-medium ${shot.result === "make" ? "text-emerald-400" : "text-rose-400"}`}>
                    {shot.result === "make" ? "Made" : "Missed"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("login");
  const [sessionId, setSessionId] = useState("s1");

  if (page === "login") return <LoginPage onLogin={() => setPage("dashboard")} />;

  return (
    <Shell page={page} onNavigate={setPage}>
      {page === "dashboard" && <DashboardPage onNavigate={setPage} onSelectSession={(id) => setSessionId(id)} />}
      {page === "upload"    && <UploadPage    onNavigate={setPage} onSelectSession={(id) => setSessionId(id)} />}
      {page === "report"    && <ReportPage sessionId={sessionId} />}
    </Shell>
  );
}
