import { useState, useRef, useCallback, useEffect } from "react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import {
  LayoutDashboard, Upload, Camera, BarChart2, User,
  Settings as SettingsIcon, LogOut, Menu, X, ChevronRight,
  Video, Target, TrendingUp, Zap, Check, Film, Activity,
  Bell, Lock, Trash2, Edit2, Mail, CircleDot, AlertTriangle,
  CheckCircle, Wifi, WifiOff, ArrowRight, Eye, EyeOff,
  Clock, Shield,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Page =
  | "landing" | "login" | "signup" | "forgot-password"
  | "dashboard" | "upload" | "record" | "statistics" | "profile" | "settings";

// ─── Mock data ────────────────────────────────────────────────────────────────

const SESSIONS = [
  { id: "s1", name: "Evening Shoot",    date: "Jun 29, 2026", made: 67,  attempted: 98,  status: "analyzed"   },
  { id: "s2", name: "Morning Drills",   date: "Jun 27, 2026", made: 54,  attempted: 80,  status: "analyzed"   },
  { id: "s3", name: "Full Practice",    date: "Jun 24, 2026", made: 89,  attempted: 130, status: "analyzed"   },
  { id: "s4", name: "3PT Workshop",     date: "Jun 21, 2026", made: 31,  attempted: 60,  status: "analyzed"   },
  { id: "s5", name: "Free Throw Focus", date: "Jun 18, 2026", made: 45,  attempted: 55,  status: "processing" },
];

const TREND_DATA = [
  { session: "Jun 4",  fg: 55 },
  { session: "Jun 8",  fg: 60 },
  { session: "Jun 12", fg: 58 },
  { session: "Jun 18", fg: 65 },
  { session: "Jun 21", fg: 52 },
  { session: "Jun 24", fg: 68 },
  { session: "Jun 27", fg: 68 },
  { session: "Jun 29", fg: 73 },
];

// ─── Utilities ────────────────────────────────────────────────────────────────

function fgPct(made: number, att: number) {
  if (!att) return "—";
  return (made / att * 100).toFixed(1) + "%";
}

// ─── Design atoms ─────────────────────────────────────────────────────────────

const F = { display: "'Barlow Condensed', sans-serif", body: "'Barlow', sans-serif", mono: "'DM Mono', monospace" };

function Btn({
  children, variant = "primary", size = "md", full = false,
  disabled = false, onClick, type = "button", className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "orange" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  full?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "px-3 py-1.5 text-sm", md: "px-4 py-2.5 text-sm", lg: "px-6 py-3 text-[0.95rem]" };
  const variants = {
    primary: "bg-[#2563eb] text-white hover:bg-[#1d4ed8] shadow-sm",
    orange:  "bg-[#f97316] text-white hover:bg-[#ea580c] shadow-sm",
    outline: "border border-[#e2e8f0] text-[#0d1b2a] bg-white hover:bg-[#f8fafc]",
    ghost:   "text-[#64748b] hover:text-[#0d1b2a] hover:bg-[#f1f5f9]",
    danger:  "bg-red-500 text-white hover:bg-red-600 shadow-sm",
  };
  return (
    <button
      type={type} disabled={disabled} onClick={onClick}
      className={`${base} ${sizes[size]} ${variants[variant]} ${full ? "w-full" : ""} ${className}`}
      style={{ fontFamily: F.body }}
    >
      {children}
    </button>
  );
}

function Field({
  label, type = "text", placeholder, value, onChange, rightEl, hint,
}: {
  label: string; type?: string; placeholder?: string;
  value: string; onChange: (v: string) => void;
  rightEl?: React.ReactNode; hint?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-semibold text-[#0d1b2a]" style={{ fontFamily: F.body }}>{label}</label>
      <div className="relative">
        <input
          type={type} placeholder={placeholder} value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-[#f8fafc] border border-[#e2e8f0] rounded-xl px-3.5 py-2.5 text-sm text-[#0d1b2a] placeholder:text-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/20 transition-all"
          style={{ fontFamily: F.body }}
        />
        {rightEl && <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightEl}</div>}
      </div>
      {hint && <p className="text-xs text-[#64748b]">{hint}</p>}
    </div>
  );
}

function KPICard({
  label, value, sub, icon: Icon, accent = "#2563eb", tint = "#eff6ff",
}: {
  label: string; value: string; sub?: string;
  icon: React.ElementType; accent?: string; tint?: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#e8eef6]">
      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ background: tint }}>
        <Icon size={20} style={{ color: accent }} />
      </div>
      <div className="text-[2rem] font-black text-[#0d1b2a] leading-none mb-1"
        style={{ fontFamily: F.display, fontWeight: 800 }}>
        {value}
      </div>
      <div className="text-sm font-semibold text-[#0d1b2a]">{label}</div>
      {sub && <div className="text-xs text-[#64748b] mt-0.5">{sub}</div>}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  return status === "analyzed"
    ? <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100" style={{ fontFamily: F.mono }}>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />Analyzed
      </span>
    : <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-100" style={{ fontFamily: F.mono }}>
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />Processing
      </span>;
}

function SectionTitle({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="font-bold text-[#0d1b2a] text-[0.95rem]">{title}</h2>
      {action}
    </div>
  );
}

function SessionTable({ rows }: { rows: typeof SESSIONS }) {
  return (
    <div className="bg-white rounded-2xl border border-[#e8eef6] overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ fontFamily: F.body }}>
          <thead>
            <tr className="border-b border-[#f1f5f9] bg-[#f8fafc]">
              {["Session", "Date", "FG Made", "FG Attempted", "FG%", "Status"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-[#94a3b8] uppercase tracking-wide"
                  style={{ fontFamily: F.mono }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-[#f8fafc] last:border-0 hover:bg-[#f8fafc] transition-colors">
                <td className="px-4 py-3 font-semibold text-[#0d1b2a]">{s.name}</td>
                <td className="px-4 py-3 text-[#64748b] text-xs" style={{ fontFamily: F.mono }}>{s.date}</td>
                <td className="px-4 py-3 font-bold text-[#0d1b2a]">{s.made}</td>
                <td className="px-4 py-3 text-[#64748b]">{s.attempted}</td>
                <td className="px-4 py-3">
                  <span className="font-black text-[#2563eb]" style={{ fontFamily: F.display, fontSize: "1.05rem" }}>
                    {fgPct(s.made, s.attempted)}
                  </span>
                </td>
                <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Public nav ───────────────────────────────────────────────────────────────

function PublicNav({ onNav }: { onNav: (p: Page) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-md border-b border-[#e8eef6]">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <button onClick={() => onNav("landing")} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#2563eb] flex items-center justify-center shadow-sm">
            <CircleDot size={16} className="text-white" />
          </div>
          <span className="font-black text-[#0d1b2a] text-lg tracking-tight"
            style={{ fontFamily: F.display, fontWeight: 900 }}>
            CourtVision
          </span>
        </button>
        <div className="hidden md:flex items-center gap-2">
          <Btn variant="ghost" size="sm" onClick={() => onNav("login")}>Sign In</Btn>
          <Btn variant="orange" size="sm" onClick={() => onNav("signup")}>Get Started</Btn>
        </div>
        <button className="md:hidden text-[#64748b] p-1" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-[#e8eef6] bg-white px-5 py-4 flex flex-col gap-2">
          <Btn variant="ghost" full onClick={() => { onNav("login"); setOpen(false); }}>Sign In</Btn>
          <Btn variant="orange" full onClick={() => { onNav("signup"); setOpen(false); }}>Get Started</Btn>
        </div>
      )}
    </nav>
  );
}

// ─── Landing page ─────────────────────────────────────────────────────────────

function LandingPage({ onNav }: { onNav: (p: Page) => void }) {
  const features = [
    {
      icon: Upload, title: "Smart Video Upload",
      desc: "Drag & drop game footage or record directly from your device. Supports MP4, MOV, and AVI up to 4K.",
      accent: "#2563eb", tint: "#eff6ff",
    },
    {
      icon: Target, title: "Automatic Stat Tracking",
      desc: "AI-powered computer vision detects every shot attempt and logs makes, misses, and shot types automatically.",
      accent: "#f97316", tint: "#fff7ed",
    },
    {
      icon: Zap, title: "AI Coaching",
      desc: "Coming soon — personalized form analysis and drill recommendations based on your shooting patterns.",
      accent: "#8b5cf6", tint: "#f5f3ff", badge: "Coming Soon",
    },
  ];

  const steps = [
    { n: "01", label: "Upload Your Footage", desc: "Drop in a recorded clip or connect a live camera at the court.", color: "#2563eb" },
    { n: "02", label: "AI Analyzes Your Shots", desc: "Our model detects attempts, trajectories, makes, and misses frame-by-frame.", color: "#f97316" },
    { n: "03", label: "Review Your Stats", desc: "Get a full breakdown by shot type with trend charts over time.", color: "#10b981" },
  ];

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: F.body }}>
      <PublicNav onNav={onNav} />

      {/* Hero */}
      <section className="pt-28 pb-20 px-5 bg-gradient-to-br from-[#f0f4f8] via-white to-[#eff6ff]">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#fff7ed] text-[#f97316] text-xs font-bold px-3 py-1.5 rounded-full mb-5"
              style={{ fontFamily: F.mono }}>
              <span className="w-1.5 h-1.5 rounded-full bg-[#f97316] animate-pulse" />
              AI-Powered Basketball Analytics
            </div>
            <h1 className="font-black text-[#0d1b2a] leading-[1.05] mb-5"
              style={{ fontFamily: F.display, fontWeight: 900, fontSize: "clamp(2.6rem,5vw,3.8rem)" }}>
              Track Every Shot.<br />
              <span className="text-[#2563eb]">Elevate</span> Your Game.
            </h1>
            <p className="text-[#64748b] text-lg leading-relaxed mb-8 max-w-lg">
              Upload your basketball footage and let CourtVision automatically detect and record
              your shooting stats — layups, mid-range jumpers, threes, and more.
            </p>
            <div className="flex flex-wrap gap-3 mb-10">
              <Btn variant="orange" size="lg" onClick={() => onNav("signup")}>
                Get Started Free <ArrowRight size={17} />
              </Btn>
              <Btn variant="outline" size="lg" onClick={() => onNav("login")}>
                Sign In
              </Btn>
            </div>
            <div className="flex gap-8">
              {[["98%", "Detection Accuracy"], ["12K+", "Shots Analyzed"], ["500+", "Players"]].map(([v, l]) => (
                <div key={l}>
                  <div className="text-2xl font-black text-[#0d1b2a]" style={{ fontFamily: F.display }}>{v}</div>
                  <div className="text-xs text-[#94a3b8] mt-0.5" style={{ fontFamily: F.mono }}>{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero visual */}
          <div className="relative hidden lg:block">
            <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-[#2563eb]/10 to-[#f97316]/10 blur-3xl" />
            <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white">
              <img
                src="https://images.unsplash.com/photo-1546519638-68e109498ffc?w=720&h=520&fit=crop&auto=format"
                alt="Basketball player shooting"
                className="w-full object-cover"
              />
              {/* Floating stat chip */}
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur rounded-2xl p-4 shadow-xl flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#eff6ff] flex items-center justify-center shrink-0">
                  <Activity size={20} className="text-[#2563eb]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-[#94a3b8] mb-0.5" style={{ fontFamily: F.mono }}>Latest Session</div>
                  <div className="text-sm font-bold text-[#0d1b2a] truncate">Evening Shoot · Jun 29</div>
                </div>
                <div className="text-3xl font-black text-[#f97316] shrink-0"
                  style={{ fontFamily: F.display }}>68.4%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-5 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-3" style={{ fontFamily: F.mono }}>
              What CourtVision Does
            </p>
            <h2 className="font-black text-[#0d1b2a]"
              style={{ fontFamily: F.display, fontWeight: 900, fontSize: "clamp(2rem,4vw,2.8rem)" }}>
              Everything you need to analyze your game
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, desc, accent, tint, badge }) => (
              <div key={title}
                className="relative bg-[#f8fafc] rounded-2xl p-6 border border-[#e8eef6] hover:shadow-md hover:-translate-y-0.5 transition-all">
                {badge && (
                  <span className="absolute top-4 right-4 bg-violet-100 text-violet-700 text-xs font-bold px-2.5 py-0.5 rounded-full"
                    style={{ fontFamily: F.mono }}>
                    {badge}
                  </span>
                )}
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4" style={{ background: tint }}>
                  <Icon size={24} style={{ color: accent }} />
                </div>
                <h3 className="font-black text-[#0d1b2a] mb-2"
                  style={{ fontFamily: F.display, fontWeight: 800, fontSize: "1.2rem" }}>
                  {title}
                </h3>
                <p className="text-sm text-[#64748b] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-5 bg-[#f0f4f8]">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-widest mb-3" style={{ fontFamily: F.mono }}>
              How It Works
            </p>
            <h2 className="font-black text-[#0d1b2a]"
              style={{ fontFamily: F.display, fontWeight: 900, fontSize: "clamp(2rem,4vw,2.8rem)" }}>
              Up and running in three steps
            </h2>
          </div>
          <div className="space-y-4">
            {steps.map(({ n, label, desc, color }) => (
              <div key={n} className="flex items-center gap-6 bg-white rounded-2xl p-6 border border-[#e8eef6] shadow-sm">
                <div className="text-5xl font-black leading-none shrink-0"
                  style={{ fontFamily: F.display, color }}>
                  {n}
                </div>
                <div>
                  <h3 className="font-black text-[#0d1b2a] mb-1"
                    style={{ fontFamily: F.display, fontWeight: 800, fontSize: "1.15rem" }}>
                    {label}
                  </h3>
                  <p className="text-sm text-[#64748b] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-5 bg-[#0f1e35]">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-black text-white mb-4"
            style={{ fontFamily: F.display, fontWeight: 900, fontSize: "clamp(2rem,4vw,2.8rem)" }}>
            Ready to track your shots?
          </h2>
          <p className="text-white/50 text-base mb-8">
            Join hundreds of players using CourtVision to understand and improve their game.
          </p>
          <Btn variant="orange" size="lg" onClick={() => onNav("signup")}>
            Create Free Account <ArrowRight size={17} />
          </Btn>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0d1b2a] px-5 py-7">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#2563eb] flex items-center justify-center">
              <CircleDot size={13} className="text-white" />
            </div>
            <span className="font-black text-white text-sm" style={{ fontFamily: F.display, fontWeight: 900 }}>CourtVision</span>
          </div>
          <p className="text-white/25 text-xs" style={{ fontFamily: F.mono }}>© 2026 CourtVision. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

// ─── Auth shell ───────────────────────────────────────────────────────────────

function AuthShell({ children, title, sub }: { children: React.ReactNode; title: string; sub: string }) {
  return (
    <div className="min-h-screen flex" style={{ fontFamily: F.body }}>
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-[45%] bg-[#0f1e35] flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0"
          style={{ backgroundImage: "radial-gradient(circle at 25% 55%, rgba(37,99,235,0.25) 0%, transparent 55%), radial-gradient(circle at 80% 15%, rgba(249,115,22,0.18) 0%, transparent 50%)" }} />
        {/* Logo */}
        <div className="relative flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#f97316] flex items-center justify-center shadow-md">
            <CircleDot size={18} className="text-white" />
          </div>
          <span className="font-black text-white text-xl" style={{ fontFamily: F.display, fontWeight: 900 }}>
            CourtVision
          </span>
        </div>
        {/* Bottom copy */}
        <div className="relative">
          <p className="text-white/35 text-xs uppercase tracking-widest mb-3" style={{ fontFamily: F.mono }}>
            AI Basketball Analytics
          </p>
          <h2 className="font-black text-white leading-tight mb-4"
            style={{ fontFamily: F.display, fontWeight: 900, fontSize: "2.5rem" }}>
            Know your game<br /><span className="text-[#f97316]">inside out.</span>
          </h2>
          <p className="text-white/45 text-sm leading-relaxed max-w-xs">
            Automatically track field goal stats from your video footage with no manual logging required.
          </p>
          <div className="flex gap-7 mt-9">
            {[["98%", "Shot Detection"], ["500+", "Players"], ["4K", "Video Support"]].map(([v, l]) => (
              <div key={l}>
                <div className="text-2xl font-black text-[#f97316]" style={{ fontFamily: F.display }}>{v}</div>
                <div className="text-white/30 text-xs mt-0.5" style={{ fontFamily: F.mono }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-14 bg-[#f0f4f8]">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-sm border border-[#e8eef6] p-8">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-7 lg:hidden">
            <div className="w-7 h-7 rounded-lg bg-[#2563eb] flex items-center justify-center">
              <CircleDot size={14} className="text-white" />
            </div>
            <span className="font-black text-[#0d1b2a]" style={{ fontFamily: F.display, fontWeight: 900 }}>CourtVision</span>
          </div>
          <h2 className="font-black text-[#0d1b2a] mb-1" style={{ fontFamily: F.display, fontWeight: 800, fontSize: "1.7rem" }}>
            {title}
          </h2>
          <p className="text-sm text-[#64748b] mb-7">{sub}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function LoginPage({ onNav }: { onNav: (p: Page) => void }) {
  const [email, setEmail] = useState("");
  const [pw, setPw]       = useState("");
  const [show, setShow]   = useState(false);
  const [busy, setBusy]   = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    setTimeout(() => { setBusy(false); onNav("dashboard"); }, 900);
  }

  return (
    <AuthShell title="Welcome back" sub="Sign in to your CourtVision account">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
        <Field
          label="Password" type={show ? "text" : "password"} placeholder="••••••••"
          value={pw} onChange={setPw}
          rightEl={
            <button type="button" onClick={() => setShow(!show)} className="text-[#94a3b8] hover:text-[#64748b] transition-colors">
              {show ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
        />
        <div className="flex justify-end">
          <button type="button" onClick={() => onNav("forgot-password")}
            className="text-xs font-semibold text-[#2563eb] hover:text-[#1d4ed8] transition-colors">
            Forgot password?
          </button>
        </div>
        <Btn type="submit" variant="primary" full disabled={busy}>
          {busy
            ? <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>Signing in…</>
            : "Sign In"}
        </Btn>
      </form>
      <p className="text-center text-xs text-[#64748b] mt-6">
        Don&apos;t have an account?{" "}
        <button onClick={() => onNav("signup")} className="font-bold text-[#2563eb] hover:text-[#1d4ed8] transition-colors">
          Sign up free
        </button>
      </p>
    </AuthShell>
  );
}

// ─── Sign Up ──────────────────────────────────────────────────────────────────

function SignUpPage({ onNav }: { onNav: (p: Page) => void }) {
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [pw, setPw]           = useState("");
  const [confirm, setConfirm] = useState("");
  const [agreed, setAgreed]   = useState(false);
  const [busy, setBusy]       = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    setTimeout(() => { setBusy(false); onNav("dashboard"); }, 900);
  }

  return (
    <AuthShell title="Create account" sub="Start tracking your shots for free today">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Full Name" placeholder="Marcus Ellis" value={name} onChange={setName} />
        <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
        <Field label="Password" type="password" placeholder="Min. 8 characters" value={pw} onChange={setPw} />
        <Field label="Confirm Password" type="password" placeholder="Repeat password" value={confirm} onChange={setConfirm} />
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 rounded accent-[#2563eb]" />
          <span className="text-xs text-[#64748b] leading-relaxed">
            I agree to the{" "}
            <span className="text-[#2563eb] font-semibold">Terms of Service</span> and{" "}
            <span className="text-[#2563eb] font-semibold">Privacy Policy</span>
          </span>
        </label>
        <Btn type="submit" variant="orange" full disabled={busy || !agreed}>
          {busy ? "Creating account…" : "Create Account"}
        </Btn>
      </form>
      <p className="text-center text-xs text-[#64748b] mt-6">
        Already have an account?{" "}
        <button onClick={() => onNav("login")} className="font-bold text-[#2563eb] hover:text-[#1d4ed8] transition-colors">
          Sign in
        </button>
      </p>
    </AuthShell>
  );
}

// ─── Forgot Password ──────────────────────────────────────────────────────────

function ForgotPasswordPage({ onNav }: { onNav: (p: Page) => void }) {
  const [email, setEmail] = useState("");
  const [sent, setSent]   = useState(false);

  return (
    <AuthShell title="Reset password" sub="We'll send a reset link to your email address">
      {sent ? (
        <div className="text-center py-4">
          <div className="w-14 h-14 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={28} className="text-emerald-500" />
          </div>
          <h3 className="font-bold text-[#0d1b2a] mb-2">Check your inbox</h3>
          <p className="text-sm text-[#64748b] mb-7">
            We sent a reset link to <strong>{email}</strong>. It expires in 15 minutes.
          </p>
          <Btn variant="outline" onClick={() => onNav("login")}>Back to Sign In</Btn>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
          <Field label="Email" type="email" placeholder="you@example.com" value={email} onChange={setEmail} />
          <Btn type="submit" variant="primary" full disabled={!email}>Send Reset Link</Btn>
          <Btn variant="ghost" full onClick={() => onNav("login")}>Back to Sign In</Btn>
        </form>
      )}
    </AuthShell>
  );
}

// ─── App sidebar + shell ──────────────────────────────────────────────────────

const NAV = [
  { id: "dashboard",  label: "Dashboard",    icon: LayoutDashboard },
  { id: "upload",     label: "Upload Video", icon: Upload          },
  { id: "record",     label: "Record Live",  icon: Camera          },
  { id: "statistics", label: "Statistics",   icon: BarChart2       },
  { id: "profile",    label: "Profile",      icon: User            },
  { id: "settings",   label: "Settings",     icon: SettingsIcon    },
] as const;

function Sidebar({ page, onNav, onClose }: { page: Page; onNav: (p: Page) => void; onClose?: () => void }) {
  return (
    <aside className="w-64 h-full bg-[#0f1e35] flex flex-col shrink-0">
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#f97316] flex items-center justify-center shadow-sm">
            <CircleDot size={16} className="text-white" />
          </div>
          <span className="font-black text-white tracking-tight"
            style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.1rem" }}>
            CourtVision
          </span>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-white/30 hover:text-white transition-colors lg:hidden">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 py-5 space-y-0.5 overflow-y-auto">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active = page === id;
          return (
            <button
              key={id}
              onClick={() => { onNav(id as Page); onClose?.(); }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active ? "bg-white/10 text-white" : "text-white/45 hover:text-white/80 hover:bg-white/[0.06]"
              }`}
              style={{ fontFamily: F.body }}
            >
              <Icon size={18} style={{ color: active ? "#f97316" : undefined }} />
              {label}
              {active && <ChevronRight size={13} className="ml-auto opacity-30" />}
            </button>
          );
        })}
      </nav>

      {/* User row */}
      <div className="px-3 pb-5 pt-4 border-t border-white/[0.08] space-y-0.5">
        <div className="flex items-center gap-3 px-3.5 py-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] flex items-center justify-center shrink-0">
            <span className="text-white text-xs font-black" style={{ fontFamily: F.display }}>ME</span>
          </div>
          <div className="min-w-0">
            <div className="text-white text-xs font-bold truncate">Marcus Ellis</div>
            <div className="text-white/35 text-xs truncate">Guard · #23</div>
          </div>
        </div>
        <button
          onClick={() => onNav("landing")}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm text-white/35 hover:text-white/70 hover:bg-white/[0.06] transition-all"
          style={{ fontFamily: F.body }}
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

function AppShell({ page, onNav, children }: { page: Page; onNav: (p: Page) => void; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-screen bg-[#f0f4f8] overflow-hidden" style={{ fontFamily: F.body }}>
      {/* Desktop sidebar */}
      <div className="hidden lg:flex">
        <Sidebar page={page} onNav={onNav} />
      </div>
      {/* Mobile sidebar */}
      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} />
          <div className="fixed inset-y-0 left-0 z-50 lg:hidden">
            <Sidebar page={page} onNav={onNav} onClose={() => setOpen(false)} />
          </div>
        </>
      )}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile header */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3.5 bg-white border-b border-[#e8eef6] shrink-0">
          <button onClick={() => setOpen(true)} className="text-[#64748b] p-0.5">
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-[#2563eb] flex items-center justify-center">
              <CircleDot size={13} className="text-white" />
            </div>
            <span className="font-black text-[#0d1b2a] text-sm" style={{ fontFamily: F.display, fontWeight: 900 }}>
              CourtVision
            </span>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function DashboardPage({ onNav }: { onNav: (p: Page) => void }) {
  const totalMade = SESSIONS.reduce((s, r) => s + r.made, 0);
  const totalAtt  = SESSIONS.reduce((s, r) => s + r.attempted, 0);

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <p className="text-xs text-[#94a3b8] mb-0.5" style={{ fontFamily: F.mono }}>Good evening</p>
          <h1 className="font-black text-[#0d1b2a] leading-tight"
            style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.9rem" }}>
            Marcus Ellis
          </h1>
        </div>
        <Btn variant="orange" onClick={() => onNav("upload")}>
          <Upload size={15} /> New Session
        </Btn>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <KPICard label="FG Made"       value={String(totalMade)} sub="Season total"   icon={Target}     accent="#2563eb" tint="#eff6ff" />
        <KPICard label="FG Attempted"  value={String(totalAtt)}  sub="Season total"   icon={Activity}   accent="#f97316" tint="#fff7ed" />
        <KPICard label="FG Percentage" value={fgPct(totalMade, totalAtt)} sub="Season avg" icon={TrendingUp} accent="#10b981" tint="#ecfdf5" />
        <KPICard label="Videos"        value="18"                sub="Uploaded"       icon={Film}       accent="#8b5cf6" tint="#f5f3ff" />
      </div>

      {/* Chart + quick actions */}
      <div className="grid lg:grid-cols-[1fr_256px] gap-5 mb-7">
        <div className="bg-white rounded-2xl border border-[#e8eef6] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-[#0d1b2a] text-sm">FG% Trend</h2>
              <p className="text-xs text-[#94a3b8] mt-0.5">Last 8 sessions</p>
            </div>
            <Btn variant="ghost" size="sm" onClick={() => onNav("statistics")}>
              Full Stats <ChevronRight size={14} />
            </Btn>
          </div>
          <ResponsiveContainer width="100%" height={185}>
            <AreaChart data={TREND_DATA} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-fg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#2563eb" stopOpacity={0.16} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0}    />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="session" tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: F.mono }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: F.mono }} axisLine={false} tickLine={false} domain={[40, 85]} />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #e8eef6", borderRadius: 10, fontSize: 12, fontFamily: F.body }}
                labelStyle={{ color: "#64748b" }}
                formatter={(v: number) => [`${v}%`, "FG%"]}
              />
              <Area type="monotone" dataKey="fg" stroke="#2563eb" strokeWidth={2.5}
                fill="url(#grad-fg)" dot={false} activeDot={{ r: 5, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick actions */}
        <div className="bg-white rounded-2xl border border-[#e8eef6] p-5 shadow-sm flex flex-col">
          <h2 className="font-bold text-[#0d1b2a] text-sm mb-4">Quick Actions</h2>
          <div className="space-y-2 flex-1">
            {[
              { label: "Upload Video", icon: Upload,  page: "upload",     accent: "#2563eb", tint: "#eff6ff" },
              { label: "Record Live",  icon: Camera,  page: "record",     accent: "#f97316", tint: "#fff7ed" },
              { label: "View Stats",   icon: BarChart2, page: "statistics", accent: "#10b981", tint: "#ecfdf5" },
            ].map(({ label, icon: Icon, page, accent, tint }) => (
              <button key={label} onClick={() => onNav(page as Page)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-[#f8fafc] transition-colors text-left group">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all" style={{ background: tint }}>
                  <Icon size={17} style={{ color: accent }} />
                </div>
                <span className="text-sm font-semibold text-[#0d1b2a]">{label}</span>
                <ChevronRight size={14} className="ml-auto text-[#cbd5e1] group-hover:text-[#94a3b8] transition-colors" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent history */}
      <SectionTitle
        title="Recent Analysis History"
        action={<Btn variant="ghost" size="sm" onClick={() => onNav("statistics")}>See all <ChevronRight size={14} /></Btn>}
      />
      <SessionTable rows={SESSIONS.slice(0, 4)} />
    </div>
  );
}

// ─── Upload page ──────────────────────────────────────────────────────────────

type UploadStage = "idle" | "dragging" | "selected" | "analyzing" | "done";

function UploadPage({ onNav }: { onNav: (p: Page) => void }) {
  const [stage, setStage]     = useState<UploadStage>("idle");
  const [file, setFile]       = useState({ name: "", size: "" });
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProg]   = useState(0);
  const fileRef               = useRef<HTMLInputElement>(null);

  const STEPS = ["Detecting court boundary", "Tracking player movement", "Classifying shot attempts", "Logging makes & misses"];
  const stepIdx = Math.min(Math.floor((progress / 100) * STEPS.length), STEPS.length - 1);

  function pick(f: File) {
    setFile({ name: f.name, size: (f.size / 1048576).toFixed(1) + " MB" });
    setPreview(URL.createObjectURL(f));
    setStage("selected");
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) pick(f); else setStage("idle");
  }, []);

  function analyze() {
    setStage("analyzing"); setProg(0);
    const iv = setInterval(() => setProg((p) => {
      if (p >= 100) { clearInterval(iv); setStage("done"); return 100; }
      return Math.min(p + Math.random() * 7 + 2, 100);
    }), 200);
  }

  function reset() { setStage("idle"); setFile({ name: "", size: "" }); setPreview(null); setProg(0); }

  if (stage === "done") return (
    <div className="flex flex-col items-center justify-center min-h-full p-8 text-center">
      <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mb-5">
        <CheckCircle size={30} className="text-emerald-500" />
      </div>
      <h2 className="font-black text-[#0d1b2a] mb-2" style={{ fontFamily: F.display, fontWeight: 800, fontSize: "1.6rem" }}>
        Analysis Complete
      </h2>
      <p className="text-[#64748b] text-sm mb-8 max-w-xs">
        Your video has been fully processed. Head to Statistics to review your results.
      </p>
      <div className="flex gap-3">
        <Btn variant="primary" onClick={() => onNav("statistics")}>View Statistics</Btn>
        <Btn variant="outline" onClick={reset}>Upload Another</Btn>
      </div>
    </div>
  );

  if (stage === "analyzing") return (
    <div className="flex items-center justify-center min-h-full p-8">
      <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-8 max-w-md w-full text-center">
        <div className="w-14 h-14 bg-[#eff6ff] rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
          <Zap size={24} className="text-[#2563eb]" />
        </div>
        <h2 className="font-black text-[#0d1b2a] mb-1" style={{ fontFamily: F.display, fontWeight: 800, fontSize: "1.5rem" }}>
          Analyzing footage
        </h2>
        <p className="text-sm text-[#94a3b8] mb-6" style={{ fontFamily: F.mono }}>{file.name}</p>
        <div className="flex justify-between text-xs text-[#94a3b8] mb-2" style={{ fontFamily: F.mono }}>
          <span>{STEPS[stepIdx]}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden mb-6">
          <div className="h-full bg-[#2563eb] rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <div className="space-y-2.5 text-left">
          {STEPS.map((step, i) => (
            <div key={step} className="flex items-center gap-3 text-sm">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                i < stepIdx ? "bg-emerald-100" : i === stepIdx ? "bg-[#eff6ff]" : "bg-[#f1f5f9]"
              }`}>
                {i < stepIdx
                  ? <Check size={11} className="text-emerald-600" />
                  : i === stepIdx
                  ? <div className="w-2 h-2 rounded-full bg-[#2563eb] animate-ping" />
                  : <div className="w-1.5 h-1.5 rounded-full bg-[#cbd5e1]" />}
              </div>
              <span className={i <= stepIdx ? "text-[#0d1b2a] font-medium" : "text-[#94a3b8]"}>{step}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      <div className="mb-7">
        <p className="text-xs text-[#94a3b8] mb-0.5" style={{ fontFamily: F.mono }}>New session</p>
        <h1 className="font-black text-[#0d1b2a]" style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.9rem" }}>
          Upload Video
        </h1>
        <p className="text-sm text-[#64748b] mt-1">Drop your basketball footage to automatically analyze your shooting stats</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_288px] gap-6">
        {/* Drop zone */}
        <div className="space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setStage("dragging"); }}
            onDragLeave={() => { if (stage === "dragging") setStage("idle"); }}
            onDrop={onDrop}
            onClick={() => stage !== "selected" && fileRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden ${
              stage === "dragging" ? "border-[#2563eb] bg-[#eff6ff]"
              : stage === "selected" ? "border-emerald-400 bg-emerald-50 cursor-default"
              : "border-[#e2e8f0] bg-white hover:border-[#93c5fd] hover:bg-[#f8fafc]"
            }`}
            style={{ minHeight: 300 }}
          >
            <input ref={fileRef} type="file" accept="video/*" className="hidden"
              onChange={(e) => e.target.files?.[0] && pick(e.target.files[0])} />

            {stage === "selected" && preview ? (
              <div className="w-full p-5">
                <video src={preview} controls className="w-full rounded-xl bg-black max-h-52" />
                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-sm font-bold text-[#0d1b2a] truncate max-w-[200px]">{file.name}</p>
                    <p className="text-xs text-[#94a3b8]" style={{ fontFamily: F.mono }}>{file.size}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); reset(); }}
                    className="flex items-center gap-1 text-xs text-[#94a3b8] hover:text-red-500 transition-colors">
                    <X size={13} /> Remove
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-14 px-8 text-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
                  stage === "dragging" ? "bg-[#eff6ff]" : "bg-[#f1f5f9]"
                }`}>
                  <Upload size={28} className={stage === "dragging" ? "text-[#2563eb]" : "text-[#94a3b8]"} />
                </div>
                <h3 className="font-bold text-[#0d1b2a] mb-1">
                  {stage === "dragging" ? "Drop to upload" : "Drag & drop your video here"}
                </h3>
                <p className="text-sm text-[#94a3b8] mb-4">or click to browse your files</p>
                <span className="inline-block bg-[#f1f5f9] text-[#64748b] text-xs px-3 py-1 rounded-full"
                  style={{ fontFamily: F.mono }}>
                  MP4 · MOV · AVI · up to 4 GB
                </span>
              </div>
            )}
          </div>

          {stage === "selected" && (
            <Btn variant="orange" full size="lg" onClick={analyze}>
              <Zap size={17} /> Analyze Video
            </Btn>
          )}
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5">
            <h3 className="font-bold text-[#0d1b2a] text-sm mb-4">What We Detect</h3>
            <div className="space-y-3">
              {[
                ["Layups",              "#f97316"],
                ["Mid-Range Jumpers",   "#2563eb"],
                ["3-Point Shots",       "#10b981"],
                ["Free Throws",         "#f59e0b"],
              ].map(([label, color]) => (
                <div key={label as string} className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: color as string }} />
                  <span className="text-sm text-[#0d1b2a] flex-1">{label as string}</span>
                  <Check size={13} className="text-emerald-500" />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5">
            <h3 className="font-bold text-[#0d1b2a] text-sm mb-3">Upload Progress</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-[#94a3b8]" style={{ fontFamily: F.mono }}>
                <span>0 MB</span>
                <span>{file.size || "—"}</span>
              </div>
              <div className="h-2 bg-[#f1f5f9] rounded-full overflow-hidden">
                <div className="h-full bg-[#2563eb] rounded-full transition-all"
                  style={{ width: stage === "selected" ? "100%" : "0%" }} />
              </div>
              <p className="text-xs text-[#94a3b8]" style={{ fontFamily: F.mono }}>
                {stage === "selected" ? "File ready to analyze" : "No file selected"}
              </p>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-2.5">
            <AlertTriangle size={15} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">
              Best results with a steady wide-angle shot showing the full court and basket.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Record page ──────────────────────────────────────────────────────────────

function RecordPage({ onNav }: { onNav: (p: Page) => void }) {
  const [recording, setRecording]     = useState(false);
  const [elapsed, setElapsed]         = useState(0);
  const [hasRecording, setHasRec]     = useState(false);
  const [shotCount, setShotCount]     = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  function startRec() {
    setRecording(true); setElapsed(0); setShotCount(0);
    timerRef.current = setInterval(() => {
      setElapsed((t) => t + 1);
      if (Math.random() < 0.06) setShotCount((n) => n + 1);
    }, 1000);
  }

  function stopRec() {
    setRecording(false); setHasRec(true);
    if (timerRef.current) clearInterval(timerRef.current);
  }

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const makes = Math.round(shotCount * 0.68);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-7">
        <p className="text-xs text-[#94a3b8] mb-0.5" style={{ fontFamily: F.mono }}>Live session</p>
        <h1 className="font-black text-[#0d1b2a]" style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.9rem" }}>
          Record Live
        </h1>
        <p className="text-sm text-[#64748b] mt-1">Connect a camera and track your shots in real time</p>
      </div>

      <div className="grid lg:grid-cols-[1fr_256px] gap-6">
        {/* Camera preview */}
        <div className="space-y-4">
          <div className="relative bg-[#0f1e35] rounded-2xl overflow-hidden" style={{ aspectRatio: "16/9" }}>
            {/* Placeholder */}
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-colors ${
                recording ? "bg-red-500/20" : "bg-white/[0.08]"
              }`}>
                <Camera size={32} className={recording ? "text-red-400" : "text-white/25"} />
              </div>
              <p className="text-sm" style={{ color: recording ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.2)" }}>
                {recording ? "Live feed active" : "No camera connected"}
              </p>
              {!recording && (
                <div className="flex items-center gap-1.5 text-xs" style={{ color: "rgba(255,255,255,0.15)", fontFamily: F.mono }}>
                  <WifiOff size={11} /> Awaiting device
                </div>
              )}
            </div>

            {/* Recording badge */}
            {recording && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/50 backdrop-blur rounded-full px-3 py-1.5">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <span className="text-white text-xs font-bold" style={{ fontFamily: F.mono }}>REC</span>
              </div>
            )}

            {/* Timer */}
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur rounded-xl px-3 py-1.5">
              <span className="text-white text-sm font-bold" style={{ fontFamily: F.mono }}>{fmt(elapsed)}</span>
            </div>

            {/* Live stats bar */}
            {recording && (
              <div className="absolute bottom-4 inset-x-4 bg-black/55 backdrop-blur rounded-xl p-3 grid grid-cols-3 gap-2 text-center">
                {[[String(shotCount), "Detected"], [String(makes), "Makes"], [String(shotCount - makes), "Misses"]].map(([v, l]) => (
                  <div key={l}>
                    <div className="font-black text-white text-lg leading-none" style={{ fontFamily: F.display }}>{v}</div>
                    <div className="text-white/40 text-xs mt-0.5" style={{ fontFamily: F.mono }}>{l}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-3">
            {!recording && !hasRecording && (
              <Btn variant="orange" size="lg" className="flex-1" onClick={startRec}>
                <Video size={17} /> Start Recording
              </Btn>
            )}
            {recording && (
              <Btn variant="danger" size="lg" className="flex-1" onClick={stopRec}>
                <div className="w-4 h-4 rounded bg-white/80" /> Stop Recording
              </Btn>
            )}
            {hasRecording && !recording && (
              <>
                <Btn variant="primary" size="lg" className="flex-1" onClick={() => onNav("statistics")}>
                  <Upload size={16} /> Upload & Analyze
                </Btn>
                <Btn variant="outline" onClick={() => { setHasRec(false); setElapsed(0); setShotCount(0); }}>
                  Discard
                </Btn>
              </>
            )}
          </div>

          {hasRecording && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
              <CheckCircle size={18} className="text-emerald-600 shrink-0" />
              <div>
                <p className="text-sm font-bold text-emerald-800">Recording saved — {fmt(elapsed)}</p>
                <p className="text-xs text-emerald-600 mt-0.5">{shotCount} shots detected · {makes} makes</p>
              </div>
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5 text-center">
            <p className="text-xs text-[#94a3b8] mb-2" style={{ fontFamily: F.mono }}>Session Timer</p>
            <div className="font-black text-[#2563eb] py-2"
              style={{ fontFamily: F.display, fontSize: "3.5rem", letterSpacing: "0.06em" }}>
              {fmt(elapsed)}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5">
            <h3 className="font-bold text-[#0d1b2a] text-sm mb-3">Camera Tips</h3>
            <ul className="space-y-2.5">
              {[
                "Position at half-court height",
                "Capture full court in frame",
                "Avoid strong backlighting",
                "Use a tripod for stability",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-xs text-[#64748b] leading-relaxed">
                  <Check size={12} className="text-emerald-500 shrink-0 mt-0.5" />
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#eff6ff] border border-[#bfdbfe] rounded-2xl p-4 flex gap-2.5">
            <Wifi size={14} className="text-[#2563eb] shrink-0 mt-0.5" />
            <p className="text-xs text-[#1e40af] leading-relaxed">
              Live recording requires a webcam or external camera connected to your device.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Basketball Court Model ───────────────────────────────────────────────────

const COURT_ZONES = [
  { id: "restricted",       label: "Restricted Area",     color: "#2563eb" },
  { id: "paint",            label: "Paint (In The Lane)",  color: "#7c3aed" },
  { id: "midrange",         label: "Mid-Range",            color: "#059669" },
  { id: "corner3",          label: "Corner 3",             color: "#d97706" },
  { id: "above-break-3",    label: "Above-Break 3",        color: "#dc2626" },
];

function CourtModel() {
  const [hoveredZone, setHoveredZone] = useState<string | null>(null);

  // Geometry constants (10px = 1ft, half-court 50ft × 47ft)
  const BX = 250;                    // basket center x
  const BY = 408;                    // basket y  (5.25 ft from baseline at y=460)
  const ARC_R = 237.5;               // 3pt radius (23.75 ft)
  const CX = 30;                     // corner 3pt line x (3 ft from sideline)
  // y where 3pt arc meets the corner straight lines
  const arcY = Math.round(BY - Math.sqrt(ARC_R * ARC_R - (BX - CX) * (BX - CX))); // ≈ 318

  const lineColor  = "rgba(255,255,255,0.88)";
  const dimLine    = "rgba(255,255,255,0.45)";
  const dashLine   = "rgba(255,255,255,0.45)";

  // Zone fill — lit when hovered
  function zoneFill(id: string, base: string, lit: string) {
    return hoveredZone === id ? lit : base;
  }

  return (
    <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5 lg:p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h2 className="font-bold text-[#0d1b2a]">Court Model</h2>
          <p className="text-xs text-[#94a3b8] mt-0.5">
            Half-court visualization · hover a zone to preview · heat map data populates here after analysis
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold bg-violet-50 text-violet-700 border border-violet-100 px-2.5 py-1 rounded-full"
            style={{ fontFamily: F.mono }}>
            Heat Map — Coming Soon
          </span>
          <span className="text-xs font-bold bg-[#eff6ff] text-[#2563eb] border border-blue-100 px-2.5 py-1 rounded-full"
            style={{ fontFamily: F.mono }}>
            Half Court
          </span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* ── Court SVG ── */}
        <div className="w-full max-w-[520px] mx-auto lg:mx-0 shrink-0">
          <svg
            viewBox="0 0 500 470"
            className="w-full rounded-2xl"
            style={{ display: "block", filter: "drop-shadow(0 4px 24px rgba(0,0,0,0.18))" }}
          >
            <defs>
              {/* Hardwood gradient */}
              <linearGradient id="cv-wood" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#e8a53e" />
                <stop offset="45%"  stopColor="#d4913a" />
                <stop offset="100%" stopColor="#b87828" />
              </linearGradient>
              {/* Paint overlay */}
              <linearGradient id="cv-paint" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#1e3a5f" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#1e3a5f" stopOpacity="0.38" />
              </linearGradient>
              {/* Rim glow */}
              <filter id="rim-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <clipPath id="court-clip">
                <rect width="500" height="470" rx="6" />
              </clipPath>
            </defs>

            <g clipPath="url(#court-clip)">
              {/* ── Surface ── */}
              <rect width="500" height="470" fill="url(#cv-wood)" />

              {/* Wood grain lines */}
              {Array.from({ length: 18 }, (_, i) => (
                <line key={i} x1="0" y1={(i + 1) * 26} x2="500" y2={(i + 1) * 26}
                  stroke="rgba(0,0,0,0.035)" strokeWidth="1" />
              ))}

              {/* ── Hover zone fills (invisible until hovered) ── */}
              {/* Above-break 3 left */}
              <path
                d={`M 30,${arcY} A ${ARC_R},${ARC_R} 0 0,0 ${BX},${BY - ARC_R} L ${BX},18 L 30,18 Z`}
                fill={zoneFill("above-break-3", "rgba(220,38,38,0)", "rgba(220,38,38,0.22)")}
                style={{ cursor: "crosshair", transition: "fill 0.15s" }}
                onMouseEnter={() => setHoveredZone("above-break-3")}
                onMouseLeave={() => setHoveredZone(null)}
              />
              {/* Above-break 3 right */}
              <path
                d={`M 470,${arcY} A ${ARC_R},${ARC_R} 0 0,1 ${BX},${BY - ARC_R} L ${BX},18 L 470,18 Z`}
                fill={zoneFill("above-break-3", "rgba(220,38,38,0)", "rgba(220,38,38,0.22)")}
                style={{ cursor: "crosshair", transition: "fill 0.15s" }}
                onMouseEnter={() => setHoveredZone("above-break-3")}
                onMouseLeave={() => setHoveredZone(null)}
              />
              {/* Corner 3 left */}
              <rect
                x="0" y={arcY} width="30" height={460 - arcY}
                fill={zoneFill("corner3", "rgba(217,119,6,0)", "rgba(217,119,6,0.28)")}
                style={{ cursor: "crosshair", transition: "fill 0.15s" }}
                onMouseEnter={() => setHoveredZone("corner3")}
                onMouseLeave={() => setHoveredZone(null)}
              />
              {/* Corner 3 right */}
              <rect
                x="470" y={arcY} width="30" height={460 - arcY}
                fill={zoneFill("corner3", "rgba(217,119,6,0)", "rgba(217,119,6,0.28)")}
                style={{ cursor: "crosshair", transition: "fill 0.15s" }}
                onMouseEnter={() => setHoveredZone("corner3")}
                onMouseLeave={() => setHoveredZone(null)}
              />
              {/* Mid-range zones (between 3pt and paint, outside paint) */}
              <path
                d={`M 30,${arcY} A ${ARC_R},${ARC_R} 0 1,0 470,${arcY} L 330,${arcY > 270 ? arcY : 270} L 330,270 L 170,270 L 170,${arcY > 270 ? arcY : 270} Z`}
                fill={zoneFill("midrange", "rgba(5,150,105,0)", "rgba(5,150,105,0.2)")}
                style={{ cursor: "crosshair", transition: "fill 0.15s" }}
                onMouseEnter={() => setHoveredZone("midrange")}
                onMouseLeave={() => setHoveredZone(null)}
              />

              {/* ── Paint area ── */}
              <rect x="170" y="270" width="160" height="190" fill="url(#cv-paint)"
                style={{ cursor: "crosshair", transition: "opacity 0.15s" }}
                opacity={hoveredZone === "paint" ? 1.4 : 1}
                onMouseEnter={() => setHoveredZone("paint")}
                onMouseLeave={() => setHoveredZone(null)}
              />

              {/* Restricted area fill */}
              <path
                d={`M 210,460 A 40,40 0 0,0 290,460 Z`}
                fill={zoneFill("restricted", "rgba(37,99,235,0)", "rgba(37,99,235,0.35)")}
                style={{ cursor: "crosshair", transition: "fill 0.15s" }}
                onMouseEnter={() => setHoveredZone("restricted")}
                onMouseLeave={() => setHoveredZone(null)}
              />

              {/* ── Court lines ── */}

              {/* Half-court line */}
              <line x1="0" y1="18" x2="500" y2="18" stroke={dimLine} strokeWidth="1.5" />

              {/* Center circle — bottom half visible */}
              <path d="M 190,18 A 60,60 0 0,1 310,18"
                fill="none" stroke={dimLine} strokeWidth="1.5" />

              {/* Court boundary */}
              <rect x="2" y="2" width="496" height="466" rx="4"
                fill="none" stroke={lineColor} strokeWidth="2.5" />

              {/* Baseline */}
              <line x1="0" y1="460" x2="500" y2="460" stroke={lineColor} strokeWidth="2.5" />

              {/* Paint outline */}
              <rect x="170" y="270" width="160" height="190"
                fill="none" stroke={lineColor} strokeWidth="2" />

              {/* Free throw line */}
              <line x1="170" y1="270" x2="330" y2="270" stroke={lineColor} strokeWidth="2" />

              {/* Free throw circle – top half (above FT line, solid) */}
              <path d="M 190,270 A 60,60 0 0,0 310,270"
                fill="none" stroke={lineColor} strokeWidth="2" />

              {/* Free throw circle – bottom half (inside lane, dashed) */}
              <path d="M 190,270 A 60,60 0 0,1 310,270"
                fill="none" stroke={dashLine} strokeWidth="1.5" strokeDasharray="7 5" />

              {/* Lane space marks — left side */}
              {[334, 358, 382, 406].map((y) => (
                <g key={`lane-${y}`}>
                  <line x1="162" y1={y} x2="170" y2={y} stroke={lineColor} strokeWidth="1.5" />
                  <line x1="330" y1={y} x2="338" y2={y} stroke={lineColor} strokeWidth="1.5" />
                </g>
              ))}

              {/* Elbow marks at FT line level */}
              <line x1="170" y1="262" x2="170" y2="270" stroke={lineColor} strokeWidth="1.5" />
              <line x1="330" y1="262" x2="330" y2="270" stroke={lineColor} strokeWidth="1.5" />

              {/* Restricted area arc */}
              <path d="M 210,460 A 40,40 0 0,0 290,460"
                fill="none" stroke={lineColor} strokeWidth="2" />

              {/* 3pt corner lines */}
              <line x1={CX}  y1="460" x2={CX}  y2={arcY} stroke={lineColor} strokeWidth="2" />
              <line x1="470" y1="460" x2="470" y2={arcY} stroke={lineColor} strokeWidth="2" />

              {/* 3pt arc */}
              <path d={`M ${CX},${arcY} A ${ARC_R},${ARC_R} 0 0,0 470,${arcY}`}
                fill="none" stroke={lineColor} strokeWidth="2.5" />

              {/* ── Basket system ── */}
              {/* Backboard */}
              <rect x="223" y="435" width="54" height="5" rx="1"
                fill="rgba(255,255,255,0.92)" />
              {/* Support line */}
              <line x1={BX} y1={BY + 12} x2={BX} y2="435"
                stroke="rgba(255,255,255,0.30)" strokeWidth="1.5" />
              {/* Net indicator lines */}
              {[-6, -2, 2, 6].map((dx) => (
                <line key={dx} x1={BX + dx} y1={BY + 12} x2={BX + dx * 1.4} y2={BY + 22}
                  stroke="rgba(255,255,255,0.20)" strokeWidth="1" />
              ))}
              {/* Rim */}
              <circle cx={BX} cy={BY} r="12"
                fill="none" stroke="#f97316" strokeWidth="3"
                filter="url(#rim-glow)" />
              <circle cx={BX} cy={BY} r="3" fill="#f97316" opacity="0.7" />
            </g>

            {/* Court border shadow */}
            <rect width="500" height="470" rx="6"
              fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
          </svg>
        </div>

        {/* ── Legend + info panel ── */}
        <div className="flex-1 min-w-0 space-y-4">
          {/* Zone legend */}
          <div className="bg-[#f8fafc] rounded-2xl border border-[#e8eef6] p-4">
            <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider mb-3"
              style={{ fontFamily: F.mono }}>
              Court Zones
            </p>
            <div className="space-y-2">
              {COURT_ZONES.map(({ id, label, color }) => (
                <button
                  key={id}
                  onMouseEnter={() => setHoveredZone(id)}
                  onMouseLeave={() => setHoveredZone(null)}
                  className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl transition-colors text-left ${
                    hoveredZone === id ? "bg-white shadow-sm" : "hover:bg-white/60"
                  }`}
                >
                  <div className="w-9 h-4 rounded shrink-0 opacity-75" style={{ background: color }} />
                  <span className="text-sm font-medium text-[#0d1b2a]">{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Key */}
          <div className="bg-[#f8fafc] rounded-2xl border border-[#e8eef6] p-4">
            <p className="text-xs font-bold text-[#94a3b8] uppercase tracking-wider mb-3"
              style={{ fontFamily: F.mono }}>
              Key
            </p>
            <div className="space-y-2">
              {[
                { swatch: <div className="w-5 h-5 rounded-full border-2 border-[#f97316]" />, label: "Basket / rim" },
                { swatch: <div className="w-8 h-4 rounded opacity-50 bg-[#1e3a5f]" />,       label: "Paint area" },
                { swatch: <div className="w-8 h-0.5 bg-white rounded border border-[#e2e8f0]" />, label: "Court lines" },
                { swatch: <div className="w-8 h-0.5 rounded" style={{ borderTop: "2px dashed #94a3b8" }} />, label: "Dashed markings" },
              ].map(({ swatch, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-9 flex items-center justify-center shrink-0">{swatch}</div>
                  <span className="text-xs text-[#64748b]">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Coming soon note */}
          <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4">
            <p className="text-xs font-bold text-violet-700 mb-1.5" style={{ fontFamily: F.mono }}>
              Heat Map — Coming Soon
            </p>
            <p className="text-xs text-violet-600 leading-relaxed">
              After video analysis, zones will be shaded <span className="font-semibold text-emerald-600">green</span> (hot)
              through <span className="font-semibold text-red-600">red</span> (cold) based on your FG%
              from each area of the court.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Statistics page ──────────────────────────────────────────────────────────

function StatisticsPage() {
  const analyzed  = SESSIONS.filter((s) => s.status === "analyzed");
  const totalMade = analyzed.reduce((s, r) => s + r.made, 0);
  const totalAtt  = analyzed.reduce((s, r) => s + r.attempted, 0);
  const best      = Math.max(...analyzed.map((s) => (s.made / s.attempted) * 100));

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="mb-7">
        <p className="text-xs text-[#94a3b8] mb-0.5" style={{ fontFamily: F.mono }}>Season 2026</p>
        <h1 className="font-black text-[#0d1b2a]" style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.9rem" }}>
          Statistics
        </h1>
        <p className="text-sm text-[#64748b] mt-1">Season overview, trends, and session history</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <KPICard label="FG Made"       value={String(totalMade)} sub="Analyzed sessions" icon={Target}      accent="#2563eb" tint="#eff6ff" />
        <KPICard label="FG Attempted"  value={String(totalAtt)}  sub="Analyzed sessions" icon={Activity}    accent="#f97316" tint="#fff7ed" />
        <KPICard label="FG Percentage" value={fgPct(totalMade, totalAtt)} sub="Season avg"   icon={TrendingUp}  accent="#10b981" tint="#ecfdf5" />
        <KPICard label="Best Session"  value={best.toFixed(1) + "%"} sub="Personal best" icon={Zap}         accent="#f59e0b" tint="#fffbeb" />
      </div>

      {/* Line chart */}
      <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-bold text-[#0d1b2a]">FG% Over Time</h2>
            <p className="text-xs text-[#94a3b8] mt-0.5">Shooting percentage across your last 8 sessions</p>
          </div>
          <span className="text-xs font-bold bg-[#eff6ff] text-[#2563eb] px-2.5 py-1 rounded-full"
            style={{ fontFamily: F.mono }}>
            Season 2026
          </span>
        </div>
        <ResponsiveContainer width="100%" height={230}>
          <AreaChart data={TREND_DATA} margin={{ top: 4, right: 4, left: -22, bottom: 0 }}>
            <defs>
              <linearGradient id="grad-stat" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#2563eb" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0}    />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="session" tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: F.mono }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: "#94a3b8", fontSize: 10, fontFamily: F.mono }} axisLine={false} tickLine={false} domain={[40, 85]} />
            <Tooltip
              contentStyle={{ background: "#fff", border: "1px solid #e8eef6", borderRadius: 10, fontSize: 12, fontFamily: F.body }}
              labelStyle={{ color: "#64748b" }}
              formatter={(v: number) => [`${v}%`, "FG%"]}
            />
            <Area type="monotone" dataKey="fg" stroke="#2563eb" strokeWidth={2.5} fill="url(#grad-stat)"
              dot={{ fill: "#2563eb", r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: "#2563eb", stroke: "#fff", strokeWidth: 2 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Court model */}
      <div className="mb-6">
        <CourtModel />
      </div>

      {/* Session list */}
      <div className="mb-2">
        <SectionTitle title="All Sessions" />
        <SessionTable rows={SESSIONS} />
      </div>
    </div>
  );
}

// ─── Profile page ─────────────────────────────────────────────────────────────

function ProfilePage() {
  const [editing, setEditing]   = useState(false);
  const [name, setName]         = useState("Marcus Ellis");
  const [username, setUsername] = useState("@marcus_hoops");
  const [bio, setBio]           = useState("Guard · #23 · Shooting to improve every day.");
  const [location, setLocation] = useState("Los Angeles, CA");

  const totalVids  = 18;
  const totalShots = SESSIONS.reduce((s, r) => s + r.attempted, 0);
  const totalMade  = SESSIONS.reduce((s, r) => s + r.made, 0);

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto">
      <div className="mb-7">
        <h1 className="font-black text-[#0d1b2a]" style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.9rem" }}>Profile</h1>
        <p className="text-sm text-[#64748b] mt-1">Your player profile and career summary</p>
      </div>

      <div className="grid lg:grid-cols-[272px_1fr] gap-6">
        {/* Profile card */}
        <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-6 flex flex-col items-center text-center">
          {/* Avatar */}
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] flex items-center justify-center shadow-lg">
              <span className="text-white font-black text-3xl" style={{ fontFamily: F.display }}>ME</span>
            </div>
            <button className="absolute bottom-0 right-0 w-8 h-8 bg-[#f97316] rounded-full flex items-center justify-center shadow-md hover:bg-[#ea580c] transition-colors">
              <Edit2 size={13} className="text-white" />
            </button>
          </div>

          <h2 className="font-black text-[#0d1b2a] mb-0.5" style={{ fontFamily: F.display, fontWeight: 800, fontSize: "1.4rem" }}>
            {name}
          </h2>
          <p className="text-sm text-[#64748b] mb-1">{username}</p>
          <p className="text-xs text-[#94a3b8] px-2 leading-relaxed mb-5">{bio}</p>

          {/* Mini stats */}
          <div className="w-full grid grid-cols-3 gap-2 mb-5">
            {[[String(totalVids), "Videos"], [String(totalShots), "Shots"], [fgPct(totalMade, totalShots), "FG%"]].map(([v, l]) => (
              <div key={l} className="bg-[#f8fafc] rounded-xl p-2.5 border border-[#e8eef6]">
                <div className="font-black text-[#0d1b2a] text-base leading-none"
                  style={{ fontFamily: F.display }}>{v}</div>
                <div className="text-xs text-[#94a3b8] mt-0.5">{l}</div>
              </div>
            ))}
          </div>

          <div className="w-full space-y-2 text-left">
            <div className="flex items-center gap-2.5 text-sm text-[#64748b]">
              <Mail size={13} className="shrink-0" /><span className="truncate">marcus@example.com</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-[#64748b]">
              <Activity size={13} className="shrink-0" /><span>Guard · #23</span>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Edit form */}
          <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-[#0d1b2a]">Player Info</h3>
              <Btn variant={editing ? "primary" : "outline"} size="sm" onClick={() => setEditing(!editing)}>
                {editing ? <><Check size={14} /> Save changes</> : <><Edit2 size={13} /> Edit</>}
              </Btn>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Full Name" value={name} onChange={setName} placeholder="Your name" />
              <Field label="Username"  value={username} onChange={setUsername} placeholder="@handle" />
              <Field label="Bio"       value={bio} onChange={setBio} placeholder="Short bio" />
              <Field label="Location"  value={location} onChange={setLocation} placeholder="City, State" />
            </div>
          </div>

          {/* Season summary grid */}
          <div className="bg-white rounded-2xl border border-[#e8eef6] shadow-sm p-5">
            <h3 className="font-bold text-[#0d1b2a] mb-4">Season Summary</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Total Videos Analyzed", value: String(totalVids),  accent: "#2563eb", tint: "#eff6ff" },
                { label: "Total Shots Analyzed",  value: String(totalShots), accent: "#f97316", tint: "#fff7ed" },
                { label: "Total Makes",           value: String(totalMade),  accent: "#10b981", tint: "#ecfdf5" },
                { label: "Season FG%",            value: fgPct(totalMade, totalShots), accent: "#8b5cf6", tint: "#f5f3ff" },
              ].map(({ label, value, accent, tint }) => (
                <div key={label} className="rounded-xl p-4 border border-[#e8eef6]" style={{ background: tint }}>
                  <div className="font-black text-2xl leading-none mb-1" style={{ color: accent, fontFamily: F.display }}>
                    {value}
                  </div>
                  <div className="text-xs text-[#64748b]">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Settings page ────────────────────────────────────────────────────────────

function Toggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button onClick={() => set(!on)} style={{ width: 40, height: 22 }}
      className={`rounded-full transition-colors relative shrink-0 ${on ? "bg-[#2563eb]" : "bg-[#cbd5e1]"}`}>
      <div className={`absolute top-[3px] w-4 h-4 rounded-full bg-white shadow transition-all ${on ? "left-[20px]" : "left-[3px]"}`} />
    </button>
  );
}

function SettingsPage({ onNav }: { onNav: (p: Page) => void }) {
  const [notifEmail, setNotifEmail] = useState(true);
  const [notifPush,  setNotifPush]  = useState(false);
  const [autoAnal,   setAutoAnal]   = useState(true);
  const [pubProfile, setPubProfile] = useState(false);
  const [curPw,      setCurPw]      = useState("");
  const [newPw,      setNewPw]      = useState("");
  const [confPw,     setConfPw]     = useState("");

  const sections = [
    {
      title: "Account", icon: User, danger: false,
      content: (
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full Name"     value="Marcus Ellis"       onChange={() => {}} />
            <Field label="Email Address" value="marcus@example.com" onChange={() => {}} type="email" />
          </div>
          <Field label="Username" value="@marcus_hoops" onChange={() => {}} />
          <Btn variant="primary" size="sm">Save changes</Btn>
        </div>
      ),
    },
    {
      title: "Change Password", icon: Lock, danger: false,
      content: (
        <div className="space-y-4">
          <Field label="Current Password" type="password" value={curPw} onChange={setCurPw} placeholder="••••••••" />
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="New Password"     type="password" value={newPw}  onChange={setNewPw}  placeholder="Min. 8 characters" />
            <Field label="Confirm Password" type="password" value={confPw} onChange={setConfPw} placeholder="Repeat password" />
          </div>
          <Btn variant="primary" size="sm" disabled={!curPw || !newPw || newPw !== confPw}>
            Update Password
          </Btn>
        </div>
      ),
    },
    {
      title: "Notifications", icon: Bell, danger: false,
      content: (
        <div className="space-y-4">
          {[
            { label: "Email notifications",    sub: "Get notified when analysis completes",    on: notifEmail, set: setNotifEmail },
            { label: "Push notifications",     sub: "Browser alerts for new session results",  on: notifPush,  set: setNotifPush  },
            { label: "Auto-analyze on upload", sub: "Start analysis immediately after upload", on: autoAnal,   set: setAutoAnal   },
          ].map(({ label, sub, on, set }) => (
            <div key={label} className="flex items-center justify-between gap-4 py-0.5">
              <div>
                <div className="text-sm font-semibold text-[#0d1b2a]">{label}</div>
                <div className="text-xs text-[#94a3b8] mt-0.5">{sub}</div>
              </div>
              <Toggle on={on} set={set} />
            </div>
          ))}
        </div>
      ),
    },
    {
      title: "Privacy", icon: Shield, danger: false,
      content: (
        <div className="flex items-center justify-between gap-4 py-0.5">
          <div>
            <div className="text-sm font-semibold text-[#0d1b2a]">Public profile</div>
            <div className="text-xs text-[#94a3b8] mt-0.5">Allow other players to view your stats</div>
          </div>
          <Toggle on={pubProfile} set={setPubProfile} />
        </div>
      ),
    },
    {
      title: "Danger Zone", icon: Trash2, danger: true,
      content: (
        <div className="space-y-3">
          <p className="text-sm text-[#64748b]">
            Permanently delete your account and all associated video data. This action cannot be undone.
          </p>
          <Btn variant="danger" size="sm" onClick={() => onNav("landing")}>
            <Trash2 size={14} /> Delete Account
          </Btn>
        </div>
      ),
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <div className="mb-7">
        <h1 className="font-black text-[#0d1b2a]" style={{ fontFamily: F.display, fontWeight: 900, fontSize: "1.9rem" }}>Settings</h1>
        <p className="text-sm text-[#64748b] mt-1">Manage your account and preferences</p>
      </div>
      <div className="space-y-4">
        {sections.map(({ title, icon: Icon, content, danger }) => (
          <div key={title}
            className={`bg-white rounded-2xl border shadow-sm p-5 ${danger ? "border-red-200" : "border-[#e8eef6]"}`}>
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-[#f1f5f9]">
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${danger ? "bg-red-50" : "bg-[#f1f5f9]"}`}>
                <Icon size={16} className={danger ? "text-red-500" : "text-[#64748b]"} />
              </div>
              <h3 className={`font-bold text-sm ${danger ? "text-red-600" : "text-[#0d1b2a]"}`}>{title}</h3>
            </div>
            {content}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Root ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState<Page>("landing");

  if (page === "landing")         return <LandingPage        onNav={setPage} />;
  if (page === "login")           return <LoginPage          onNav={setPage} />;
  if (page === "signup")          return <SignUpPage         onNav={setPage} />;
  if (page === "forgot-password") return <ForgotPasswordPage onNav={setPage} />;

  return (
    <AppShell page={page} onNav={setPage}>
      {page === "dashboard"  && <DashboardPage  onNav={setPage} />}
      {page === "upload"     && <UploadPage     onNav={setPage} />}
      {page === "record"     && <RecordPage     onNav={setPage} />}
      {page === "statistics" && <StatisticsPage />}
      {page === "profile"    && <ProfilePage    />}
      {page === "settings"   && <SettingsPage   onNav={setPage} />}
    </AppShell>
  );
}
