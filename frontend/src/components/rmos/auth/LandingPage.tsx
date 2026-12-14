import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { OfficialLogo } from "@/components/rmos/OfficialLogo";
import {
    Activity,
    AlertOctagon,
    ArrowRight,
    BarChart3,
    BookOpen,
    Bot,
    CalendarDays,
    CalendarRange,
    Check,
    CheckCircle2,
    ChevronRight,
    Copy,
    FileText,
    LayoutDashboard,
    Lock,
    Map,
    Menu,
    Play,
    Shield,
    ShieldAlert,
    Sparkles,
    Timer,
    Train,
    Users,
    Wrench,
    X,
    Zap,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

type PreviewTab = "corridors" | "planner" | "assistant";

interface CorridorSample {
    id: string;
    name: string;
    status: "available" | "maintenance" | "restricted" | "blocked";
    trains: number;
    blockCode?: string;
    window: string;
    detail: string;
}

const CORRIDOR_SAMPLES: CorridorSample[] = [
    {
        id: "del-agc",
        name: "Delhi – Agra",
        status: "available",
        trains: 14,
        window: "Clear · 98% capacity",
        detail: "14 active services running on schedule; next inspection window opens at 01:30.",
    },
    {
        id: "bom-pun",
        name: "Mumbai – Pune",
        status: "maintenance",
        trains: 6,
        blockCode: "BLK-204",
        window: "01:30 – 04:00",
        detail: "Scheduled rail-grinding possession (BLK-204) coordinated with Western Zone.",
    },
    {
        id: "hwh-dhn",
        name: "Howrah – Dhanbad",
        status: "restricted",
        trains: 9,
        blockCode: "BLK-311",
        window: "Speed restriction 60 km/h",
        detail: "Temporary speed restriction active; OHE crew queued for off-peak slot.",
    },
    {
        id: "mas-ajj",
        name: "Chennai – Arakkonam",
        status: "blocked",
        trains: 0,
        blockCode: "BLK-118",
        window: "Safety hold · Signal relay",
        detail: "Hard safety interlock engaged during signal relay replacement.",
    },
];

const PLANNER_PROPOSALS = [
    {
        id: "BLK-204",
        corridor: "Mumbai – Pune · Up Line",
        task: "Rail-wear grinding & ultrasonic check",
        window: "01:30 – 04:00",
        score: "94.2",
        conflicts: "0 train conflicts",
    },
    {
        id: "BLK-311",
        corridor: "Howrah – Dhanbad · Dn Line",
        task: "OHE catenary tension calibration",
        window: "02:15 – 04:45",
        score: "88.7",
        conflicts: "0 train conflicts",
    },
    {
        id: "BLK-409",
        corridor: "Delhi – Agra · Loop 3",
        task: "Point machine & turnout inspection",
        window: "03:00 – 05:00",
        score: "76.1",
        conflicts: "1 freight held",
    },
];

const ASSISTANT_PROMPTS = [
    {
        id: "priority",
        question: "Why is BLK-204 prioritized over BLK-311?",
        answer:
            "BLK-204 scores 94.2 vs 88.7 because it resolves a Critical rail-wear defect on Mumbai–Pune with zero passenger train displacement during the 01:30–04:00 night window.",
        citation: "CP-SAT Run #418 · Weighted Priority Model",
    },
    {
        id: "conflicts",
        question: "Are there any safety conflicts on Chennai–Arakkonam?",
        answer:
            "BLK-118 has an active hard safety interlock for signal relay replacement. All conflicting train paths are held until Engineering & Operations sign off.",
        citation: "Corridor Safety Rules · Interlock #12",
    },
];

const HERO_KPIS = [
    {
        label: "Trains Tracked",
        value: "29",
        hint: "Synthetic live board",
        icon: Train,
        toneClass: "border-l-blue text-blue",
    },
    {
        label: "On-Time Rate",
        value: "94.2%",
        hint: "Without recorded delay",
        icon: Timer,
        toneClass: "border-l-green text-green",
    },
    {
        label: "Safety Violations",
        value: "0",
        hint: "CP-SAT hard constraints",
        icon: Shield,
        toneClass: "border-l-green text-green",
    },
    {
        label: "Workspace Modules",
        value: "12",
        hint: "Unified operations suite",
        icon: LayoutDashboard,
        toneClass: "border-l-navy-600 text-navy-700",
    },
];

const WORKSPACE_MODULES = [
    { name: "Dashboard", icon: LayoutDashboard, summary: "Live KPIs, corridor health, queue & conflict feed." },
    { name: "Block Planner", icon: CalendarRange, summary: "CP-SAT proposed possession windows awaiting approval." },
    { name: "Maintenance", icon: Wrench, summary: "Work orders, priorities and departmental execution state." },
    { name: "Train Operations", icon: Train, summary: "Synthetic service board, running delays and path checks." },
    { name: "Corridor Availability", icon: Map, summary: "Section capacity, restrictions and inspection windows." },
    { name: "Departments", icon: Users, summary: "Cross-department block requests and sign-off workflow." },
    { name: "Weekly Plan", icon: CalendarDays, summary: "Seven-day possession schedule and daily workload." },
    { name: "Monthly Plan", icon: CalendarRange, summary: "30-day maintenance load and criticality heatmap." },
    { name: "Conflicts", icon: ShieldAlert, summary: "Detected train, resource and safety rule clashes." },
    { name: "Analytics", icon: BarChart3, summary: "Operational KPIs, block utilisation and trend charts." },
    { name: "Reports", icon: FileText, summary: "Exportable planning summaries and audit logs." },
    { name: "AI Assistant", icon: Bot, summary: "Plain-language explanations grounded in system data." },
];

/** Workflow steps - every step maps to something actually present in the repository. */
const WORKFLOW = [
    {
        step: "01",
        title: "Register maintenance demand",
        description:
            "Engineering departments raise maintenance tasks with asset, criticality, duration and due date.",
        actor: "Track, OHE & Signal Teams",
        output: "WO-204 · Critical · 150 min",
    },
    {
        step: "02",
        title: "Score and prioritise",
        description:
            "A deterministic weighted model ranks tasks across safety, train impact, criticality, urgency and effort.",
        actor: "Deterministic Scoring Engine",
        output: "Priority Score: 94.2 / 100",
    },
    {
        step: "03",
        title: "Optimise within safety rules",
        description:
            "The CP-SAT optimizer proposes possessions and maintenance windows that satisfy hard safety constraints.",
        actor: "CP-SAT Constraint Solver",
        output: "Window 01:30–04:00 · 0 violations",
    },
    {
        step: "04",
        title: "Review and approve",
        description:
            "Planners and reviewers inspect conflicts, approve, modify or reject proposals. Nothing executes automatically.",
        actor: "Human Operations Reviewer",
        output: "Sign-off Required · Audit Logged",
    },
    {
        step: "05",
        title: "Explain and track",
        description:
            "Approved plans flow to weekly and monthly boards while the AI assistant explains the reasoning on request.",
        actor: "Boards & AI Assistant",
        output: "Synced to Weekly & Monthly Plans",
    },
];

const NAV_LINKS = [
    { label: "Capabilities", href: "#capabilities" },
    { label: "Modules", href: "#modules" },
    { label: "Workflow", href: "#workflow" },
    { label: "Demo Access", href: "#demo-access" },
];

export function LandingPage() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [imageOk, setImageOk] = useState(true);

    // Interactive hero console state
    const [activeTab, setActiveTab] = useState<PreviewTab>("corridors");
    const [selectedCorridorId, setSelectedCorridorId] = useState<string>(CORRIDOR_SAMPLES[1].id);
    const [approvedBlocks, setApprovedBlocks] = useState<Record<string, boolean>>({
        "BLK-204": true,
    });
    const [solverRunning, setSolverRunning] = useState(false);
    const [solverRunCount, setSolverRunCount] = useState(418);
    const [selectedPromptId, setSelectedPromptId] = useState<string>(ASSISTANT_PROMPTS[0].id);

    // Interactive module & workflow state
    const [selectedModule, setSelectedModule] = useState(WORKSPACE_MODULES[1]);
    const [activeStep, setActiveStep] = useState(2); // 0-indexed -> step 03
    const [copiedField, setCopiedField] = useState<"user" | "pass" | null>(null);

    const selectedCorridor =
        CORRIDOR_SAMPLES.find((c) => c.id === selectedCorridorId) ?? CORRIDOR_SAMPLES[0];
    const selectedPrompt =
        ASSISTANT_PROMPTS.find((p) => p.id === selectedPromptId) ?? ASSISTANT_PROMPTS[0];

    const goTo = (path: string) => {
        setMenuOpen(false);
        navigate(path);
    };

    const scrollToCapabilities = () => {
        setMenuOpen(false);
        document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const toggleBlockApproval = (id: string) => {
        setApprovedBlocks((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const runPreviewSolver = () => {
        if (solverRunning) return;
        setSolverRunning(true);
        window.setTimeout(() => {
            setSolverRunning(false);
            setSolverRunCount((c) => c + 1);
        }, 450);
    };

    const copyCredential = async (value: string, field: "user" | "pass") => {
        try {
            await navigator.clipboard?.writeText(value);
        } catch {
            // Clipboard API may be unavailable in restricted contexts; still show feedback.
        }
        setCopiedField(field);
        window.setTimeout(() => {
            setCopiedField((current) => (current === field ? null : current));
        }, 1800);
    };

    return (
        <div className="rmos-public-page bg-paper text-ink">
            {/* ------------------------------------------------------------ */}
            {/* Navigation                                                   */}
            {/* ------------------------------------------------------------ */}
            <header className="sticky top-0 z-30 border-b border-navy-700/50 bg-navy-900/95 backdrop-blur">
                <nav className="rmos-container flex items-center justify-between gap-4 py-3" aria-label="Primary">
                    <a href="#top" className="flex min-w-0 items-center gap-3">
                        <OfficialLogo className="h-9 w-9 shrink-0" />
                        <span className="min-w-0">
                            <span className="flex items-center gap-2 truncate text-lg font-bold tracking-tight text-white">
                                RMOS
                                <span className="hidden rounded border border-navy-600 bg-navy-800 px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-300 sm:inline-block">
                                    v2.0 Sim
                                </span>
                            </span>
                            <span className="hidden text-[11px] uppercase tracking-[0.14em] text-slate-300 sm:block">
                                Railway Maintenance Optimization System
                            </span>
                        </span>
                    </a>

                    <div className="hidden items-center gap-7 lg:flex">
                        {NAV_LINKS.map((link) => (
                            <a
                                key={link.label}
                                href={link.href}
                                className="text-sm font-medium text-slate-200 transition-colors hover:text-white"
                            >
                                {link.label}
                            </a>
                        ))}
                    </div>

                    <div className="flex items-center gap-2">
                        <Button
                            size="sm"
                            onClick={() => goTo("/login")}
                            className="hidden bg-white text-navy-900 shadow-sm hover:bg-slate-100 sm:inline-flex"
                        >
                            Access Demo Workspace
                            <ArrowRight className="ml-1.5 h-4 w-4" />
                        </Button>
                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={menuOpen}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-navy-700 text-slate-200 lg:hidden"
                        >
                            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </div>
                </nav>

                {menuOpen && (
                    <div className="border-t border-navy-700 bg-navy-900 lg:hidden">
                        <div className="rmos-container flex flex-col gap-1 py-3">
                            {NAV_LINKS.map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="rounded-md px-2 py-2 text-sm font-medium text-slate-200 hover:bg-navy-800"
                                >
                                    {link.label}
                                </a>
                            ))}
                            <Button
                                size="sm"
                                onClick={() => goTo("/login")}
                                className="mt-2 w-full bg-white text-navy-900 hover:bg-slate-100"
                            >
                                Access Demo Workspace
                            </Button>
                        </div>
                    </div>
                )}
            </header>

            <main id="top" className="flex-1">
                {/* ---------------------------------------------------------- */}
                {/* Hero + Interactive Operations Console                      */}
                {/* ---------------------------------------------------------- */}
                <section className="relative isolate overflow-hidden bg-navy-900 text-white">
                    {imageOk ? (
                        <img
                            src="/railway-hero.svg"
                            alt="Illustration of a passenger train travelling on railway track"
                            onError={() => setImageOk(false)}
                            className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
                        />
                    ) : (
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    "linear-gradient(135deg, #0A1420 0%, #173352 45%, #2A5C8A 100%)",
                            }}
                            aria-hidden="true"
                        />
                    )}
                    {/* Engineering grid + radial glow */}
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{
                            backgroundImage:
                                "linear-gradient(to right, rgba(185, 210, 232, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(185, 210, 232, 0.14) 1px, transparent 1px)",
                            backgroundSize: "36px 36px",
                        }}
                        aria-hidden="true"
                    />
                    <div
                        className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-900/90 to-navy-700/80"
                        aria-hidden="true"
                    />

                    <div className="rmos-container relative py-12 sm:py-16 lg:py-20">
                        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
                            {/* Left: Headline & Actions */}
                            <div className="lg:col-span-6 rmos-fade-up">
                                <div className="inline-flex items-center gap-2 rounded-full border border-amber-line/40 bg-amber-bg/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-amber-line">
                                    <span className="h-2 w-2 animate-pulse rounded-full bg-amber-line" aria-hidden="true" />
                                    Deterministic planning · safety-constrained
                                </div>

                                <h1 className="mt-5 text-3xl font-bold leading-[1.12] tracking-tight sm:text-4xl lg:text-[2.75rem]">
                                    Railway maintenance planning that engineers can actually defend
                                </h1>

                                <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                                    RMOS combines a deterministic priority model, a CP-SAT optimiser with hard safety
                                    constraints and human approval into a single operational workspace — with an AI
                                    assistant that explains every recommendation.
                                </p>

                                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                                    <Button
                                        size="lg"
                                        onClick={() => goTo("/login")}
                                        className="w-full bg-white px-7 py-3 text-navy-900 shadow-md transition-transform hover:-translate-y-0.5 hover:bg-slate-100 sm:w-auto"
                                    >
                                        Access Demo Workspace
                                        <ArrowRight className="ml-2 h-5 w-5" />
                                    </Button>
                                    <Button
                                        size="lg"
                                        variant="outline"
                                        onClick={scrollToCapabilities}
                                        className="w-full border-slate-400/60 bg-navy-800/50 px-7 py-3 text-white hover:bg-white/10 sm:w-auto"
                                    >
                                        <BookOpen className="mr-2 h-5 w-5" />
                                        Explore RMOS
                                    </Button>
                                </div>

                                <dl className="mt-9 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
                                    <div>
                                        <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">
                                            Planner
                                        </dt>
                                        <dd className="mt-1 font-mono text-sm font-semibold text-white">
                                            CP-SAT Solver
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">
                                            Governance
                                        </dt>
                                        <dd className="mt-1 font-mono text-sm font-semibold text-white">
                                            Human Sign-Off
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-[11px] uppercase tracking-[0.12em] text-slate-400">
                                            Assistant
                                        </dt>
                                        <dd className="mt-1 font-mono text-sm font-semibold text-white">
                                            Grounded AI
                                        </dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Right: Interactive Live Workspace Preview */}
                            <div className="lg:col-span-6 rmos-fade-up" style={{ animationDelay: "90ms" }}>
                                <div className="overflow-hidden rounded-lg border border-navy-600/80 bg-navy-800/95 shadow-2xl">
                                    {/* Window Title Bar */}
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-700 bg-navy-900/95 px-4 py-2.5">
                                        <div className="flex items-center gap-2">
                                            <span className="h-2.5 w-2.5 rounded-full bg-red/80" aria-hidden="true" />
                                            <span className="h-2.5 w-2.5 rounded-full bg-amber/80" aria-hidden="true" />
                                            <span className="h-2.5 w-2.5 rounded-full bg-green/80" aria-hidden="true" />
                                            <span className="ml-2 font-mono text-xs font-medium text-slate-300">
                                                RMOS · Operations Control
                                            </span>
                                        </div>
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-green-line/40 bg-green-bg/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-green-line">
                                            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-line" />
                                            Interactive Preview
                                        </span>
                                    </div>

                                    {/* Live Animated Track Schematic Strip */}
                                    <div className="border-b border-navy-700 bg-navy-900/70 px-4 py-2.5">
                                        <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                                            <span>Live Corridor Telemetry · Up / Dn Lines</span>
                                            <span className="text-amber-line">Active Possession: BLK-204</span>
                                        </div>
                                        <div className="relative mt-2 space-y-2 overflow-hidden py-0.5">
                                            {/* Up Line */}
                                            <div className="relative h-2 w-full rounded-full bg-navy-700/80">
                                                <div
                                                    className="absolute left-[54%] top-0 h-full w-[22%] rounded-full border border-amber-line/60 bg-amber/40"
                                                    title="Maintenance Block BLK-204"
                                                />
                                                <div className="rmos-train-glide absolute -top-0.5 flex items-center gap-1">
                                                    <span className="h-3 w-7 rounded-sm bg-blue-line shadow-sm" />
                                                    <span className="font-mono text-[9px] font-semibold text-blue-line">
                                                        12002
                                                    </span>
                                                </div>
                                            </div>
                                            {/* Down Line */}
                                            <div className="relative h-2 w-full rounded-full bg-navy-700/80">
                                                <div className="rmos-train-glide-slow absolute -top-0.5 flex items-center gap-1">
                                                    <span className="h-3 w-7 rounded-sm bg-green-line shadow-sm" />
                                                    <span className="font-mono text-[9px] font-semibold text-green-line">
                                                        12951
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Preview Tab Switcher */}
                                    <div
                                        className="flex border-b border-navy-700 bg-navy-800 px-3 pt-2"
                                        role="tablist"
                                        aria-label="Workspace preview tabs"
                                    >
                                        {(
                                            [
                                                { id: "corridors", label: "Corridors", icon: Map },
                                                { id: "planner", label: "Block Planner", icon: CalendarRange },
                                                { id: "assistant", label: "AI Assistant", icon: Sparkles },
                                            ] as const
                                        ).map((tab) => {
                                            const active = activeTab === tab.id;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={active}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={`inline-flex items-center gap-1.5 rounded-t-md px-3 py-2 text-xs font-medium transition-colors ${
                                                        active
                                                            ? "bg-surface text-ink"
                                                            : "text-slate-300 hover:bg-navy-700/60 hover:text-white"
                                                    }`}
                                                >
                                                    <tab.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Preview Body */}
                                    <div key={activeTab} className="bg-surface p-4 text-ink rmos-panel-in">
                                        {activeTab === "corridors" && (
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                                            Corridor Overview
                                                        </p>
                                                        <p className="text-xs text-muted">
                                                            Click a corridor to inspect live synthetic state
                                                        </p>
                                                    </div>
                                                    <div className="hidden items-center gap-3 text-[11px] text-muted sm:flex">
                                                        <span className="flex items-center gap-1">
                                                            <span className="h-2 w-2 rounded-full bg-green" /> Available
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <span className="h-2 w-2 rounded-full bg-blue" /> Maint.
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <span className="h-2 w-2 rounded-full bg-amber" /> Restr.
                                                        </span>
                                                        <span className="flex items-center gap-1">
                                                            <span className="h-2 w-2 rounded-full bg-red" /> Blocked
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="space-y-2">
                                                    {CORRIDOR_SAMPLES.map((corridor) => {
                                                        const isSelected = corridor.id === selectedCorridor.id;
                                                        const barColor =
                                                            corridor.status === "available"
                                                                ? "bg-green"
                                                                : corridor.status === "maintenance"
                                                                  ? "bg-blue"
                                                                  : corridor.status === "restricted"
                                                                    ? "bg-amber"
                                                                    : "bg-red";

                                                        return (
                                                            <button
                                                                key={corridor.id}
                                                                type="button"
                                                                onClick={() => setSelectedCorridorId(corridor.id)}
                                                                className={`flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left transition-all ${
                                                                    isSelected
                                                                        ? "border-blue bg-blue-bg/40 shadow-xs"
                                                                        : "border-border bg-paper/60 hover:border-blue-line"
                                                                }`}
                                                            >
                                                                <span className="w-32 shrink-0 text-xs font-semibold text-ink">
                                                                    {corridor.name}
                                                                </span>
                                                                <span className="h-2 flex-1 overflow-hidden rounded-full bg-border">
                                                                    <span className={`block h-full w-full ${barColor}`} />
                                                                </span>
                                                                <span className="flex w-32 shrink-0 items-center justify-end gap-1.5">
                                                                    {corridor.trains > 0 && (
                                                                        <Badge
                                                                            variant="outline"
                                                                            className="gap-1 bg-surface font-mono text-[11px] text-ink-soft"
                                                                        >
                                                                            <Train className="h-3 w-3" />
                                                                            {corridor.trains}
                                                                        </Badge>
                                                                    )}
                                                                    {corridor.blockCode && (
                                                                        <Badge
                                                                            variant="secondary"
                                                                            className="gap-1 bg-blue-bg font-mono text-[11px] text-blue"
                                                                        >
                                                                            <Wrench className="h-3 w-3" />
                                                                            {corridor.blockCode}
                                                                        </Badge>
                                                                    )}
                                                                    {corridor.status === "blocked" && (
                                                                        <AlertOctagon
                                                                            className="h-3.5 w-3.5 text-red"
                                                                            aria-label="Blocked"
                                                                        />
                                                                    )}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                <div className="rounded-md border border-border bg-paper px-3 py-2.5 text-xs">
                                                    <div className="flex items-center justify-between font-medium text-ink">
                                                        <span>{selectedCorridor.name}</span>
                                                        <span className="font-mono text-[11px] text-blue">
                                                            {selectedCorridor.window}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 text-muted">{selectedCorridor.detail}</p>
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === "planner" && (
                                            <div className="space-y-3">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <div>
                                                        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                                            CP-SAT Run #{solverRunCount}
                                                        </p>
                                                        <p className="text-xs text-muted">
                                                            Toggle approval to preview human-in-the-loop sign-off
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={runPreviewSolver}
                                                        disabled={solverRunning}
                                                        className="inline-flex items-center gap-1.5 rounded-md border border-navy-700 bg-navy-800 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-navy-700 disabled:opacity-60"
                                                    >
                                                        <Play className="h-3 w-3" />
                                                        {solverRunning ? "Solving..." : "Re-run CP-SAT"}
                                                    </button>
                                                </div>

                                                <div className="space-y-2">
                                                    {PLANNER_PROPOSALS.map((proposal) => {
                                                        const isApproved = !!approvedBlocks[proposal.id];
                                                        return (
                                                            <div
                                                                key={proposal.id}
                                                                className="flex flex-col justify-between gap-2 rounded-md border border-border bg-paper/60 p-3 sm:flex-row sm:items-center"
                                                            >
                                                                <div className="min-w-0">
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="font-mono text-xs font-bold text-ink">
                                                                            {proposal.id}
                                                                        </span>
                                                                        <span className="truncate text-xs font-medium text-ink-soft">
                                                                            {proposal.corridor}
                                                                        </span>
                                                                    </div>
                                                                    <p className="mt-0.5 text-xs text-muted">
                                                                        {proposal.task} ·{" "}
                                                                        <span className="font-mono text-ink-soft">
                                                                            {proposal.window}
                                                                        </span>
                                                                    </p>
                                                                </div>

                                                                <div className="flex shrink-0 items-center gap-2">
                                                                    <span className="rounded border border-border bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-ink">
                                                                        Score {proposal.score}
                                                                    </span>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => toggleBlockApproval(proposal.id)}
                                                                        className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                                                                            isApproved
                                                                                ? "border-green-line bg-green-bg text-green"
                                                                                : "border-amber-line bg-amber-bg text-amber hover:bg-amber-line/30"
                                                                        }`}
                                                                    >
                                                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                                                        {isApproved ? "Approved" : "Approve"}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        {activeTab === "assistant" && (
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                                                        Grounded AI Assistant
                                                    </p>
                                                    <Badge variant="outline" className="font-mono text-[11px] text-green">
                                                        Grounded in System Data
                                                    </Badge>
                                                </div>

                                                <div className="flex flex-wrap gap-2">
                                                    {ASSISTANT_PROMPTS.map((item) => (
                                                        <button
                                                            key={item.id}
                                                            type="button"
                                                            onClick={() => setSelectedPromptId(item.id)}
                                                            className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                                                                selectedPrompt.id === item.id
                                                                    ? "border-blue bg-blue-bg text-blue"
                                                                    : "border-border bg-paper text-ink-soft hover:border-blue-line"
                                                            }`}
                                                        >
                                                            {item.question}
                                                        </button>
                                                    ))}
                                                </div>

                                                <div className="rounded-md border border-blue-line bg-blue-bg/35 p-3.5">
                                                    <div className="flex items-start gap-2.5">
                                                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-800 text-white">
                                                            <Bot className="h-3.5 w-3.5" />
                                                        </span>
                                                        <div className="space-y-2 text-xs leading-relaxed">
                                                            <p className="font-semibold text-ink">
                                                                {selectedPrompt.question}
                                                            </p>
                                                            <p className="text-ink-soft">{selectedPrompt.answer}</p>
                                                            <p className="inline-flex items-center gap-1 rounded border border-blue-line bg-surface px-2 py-0.5 font-mono text-[11px] text-blue">
                                                                <Shield className="h-3 w-3" />
                                                                Source: {selectedPrompt.citation}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ---------------------------------------------------------- */}
                {/* Simulation notice                                          */}
                {/* ---------------------------------------------------------- */}
                <section className="border-b border-amber-line bg-amber-bg">
                    <div className="rmos-container flex flex-col justify-between gap-2 py-3.5 sm:flex-row sm:items-center">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
                            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber">
                                <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-amber" aria-hidden="true" />
                                Simulation Mode
                            </span>
                            <p className="text-sm text-amber">
                                This demonstration runs entirely on synthetic data. Assets, trains, tasks and documents
                                are generated for evaluation and cannot affect real railway operations.
                            </p>
                        </div>
                        <span className="hidden shrink-0 rounded border border-amber-line bg-surface/70 px-2.5 py-0.5 font-mono text-[11px] font-medium text-amber lg:inline-block">
                            ZERO REAL-WORLD IMPACT
                        </span>
                    </div>
                </section>

                {/* ---------------------------------------------------------- */}
                {/* Dashboard-style Operational KPI Bridge Strip               */}
                {/* ---------------------------------------------------------- */}
                <section className="border-b border-border bg-paper py-6">
                    <div className="rmos-container">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {HERO_KPIS.map((kpi) => (
                                <div
                                    key={kpi.label}
                                    className={`flex items-center justify-between rounded-md border border-border border-l-4 bg-surface px-4 py-3.5 shadow-xs ${kpi.toneClass}`}
                                >
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                                            {kpi.label}
                                        </p>
                                        <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
                                            {kpi.value}
                                        </p>
                                        <p className="mt-0.5 text-xs text-muted">{kpi.hint}</p>
                                    </div>
                                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-paper">
                                        <kpi.icon className="h-5 w-5" aria-hidden="true" />
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ---------------------------------------------------------- */}
                {/* Capabilities (Bento Grid with Live Mini-Previews)          */}
                {/* ---------------------------------------------------------- */}
                <section id="capabilities" className="scroll-mt-24 bg-surface py-14 sm:py-20">
                    <div className="rmos-container">
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <div className="max-w-2xl">
                                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-blue">
                                    Core Architecture
                                </span>
                                <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                                    Core capabilities
                                </h2>
                                <p className="mt-2.5 text-base text-muted">
                                    Four connected pillars covering the maintenance lifecycle from demand to explanation.
                                </p>
                            </div>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => goTo("/login")}
                                className="w-fit border-border bg-paper text-ink hover:border-blue-line"
                            >
                                Try all modules in Demo
                                <ChevronRight className="ml-1 h-4 w-4" />
                            </Button>
                        </div>

                        <div className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-2">
                            {/* 1. Train Operations */}
                            <Card className="group border-t-2 border-t-blue border-border bg-paper/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-line hover:bg-surface hover:shadow-md">
                                <CardContent className="flex h-full flex-col justify-between p-6">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-blue-line bg-blue-bg">
                                                <Train className="h-5 w-5 text-blue" aria-hidden="true" />
                                            </span>
                                            <Badge variant="outline" className="font-mono text-[11px] text-ink-soft">
                                                Live Service Board
                                            </Badge>
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold text-ink">Train Operations</h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                            Synthetic service board with live train states, running delays and path
                                            conflicts across corridors.
                                        </p>
                                    </div>

                                    <div className="mt-5 space-y-1.5 rounded-md border border-border bg-surface p-3 font-mono text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-ink">12002 · Shatabdi Exp</span>
                                            <span className="rounded bg-green-bg px-1.5 py-0.5 text-[11px] text-green">
                                                On Time
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-ink">12951 · Rajdhani Exp</span>
                                            <span className="rounded bg-amber-bg px-1.5 py-0.5 text-[11px] text-amber">
                                                +4m Delay
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-semibold text-ink">FR-408 · Freight</span>
                                            <span className="rounded bg-blue-bg px-1.5 py-0.5 text-[11px] text-blue">
                                                Held · BLK-204
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* 2. Maintenance Planning */}
                            <Card className="group border-t-2 border-t-blue border-border bg-paper/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-line hover:bg-surface hover:shadow-md">
                                <CardContent className="flex h-full flex-col justify-between p-6">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-blue-line bg-blue-bg">
                                                <Wrench className="h-5 w-5 text-blue" aria-hidden="true" />
                                            </span>
                                            <Badge variant="outline" className="font-mono text-[11px] text-ink-soft">
                                                Cross-Department
                                            </Badge>
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold text-ink">Maintenance Planning</h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                            Work queue, work orders and execution state for engineering departments,
                                            with departmental coordination.
                                        </p>
                                    </div>

                                    <div className="mt-5 space-y-2.5 rounded-md border border-border bg-surface p-3 text-xs">
                                        <div>
                                            <div className="flex justify-between font-medium text-ink">
                                                <span>Track Geometry · Civil</span>
                                                <span className="font-mono text-blue">82%</span>
                                            </div>
                                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-paper">
                                                <div className="h-full w-[82%] rounded-full bg-blue" />
                                            </div>
                                        </div>
                                        <div>
                                            <div className="flex justify-between font-medium text-ink">
                                                <span>OHE Inspection · Electrical</span>
                                                <span className="font-mono text-green">Approved</span>
                                            </div>
                                            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-paper">
                                                <div className="h-full w-full rounded-full bg-green" />
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* 3. Safety-First Optimisation */}
                            <Card className="group border-t-2 border-t-green border-border bg-paper/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-line hover:bg-surface hover:shadow-md">
                                <CardContent className="flex h-full flex-col justify-between p-6">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-blue-line bg-blue-bg">
                                                <Shield className="h-5 w-5 text-blue" aria-hidden="true" />
                                            </span>
                                            <Badge variant="outline" className="font-mono text-[11px] text-green">
                                                CP-SAT Hard Rules
                                            </Badge>
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold text-ink">
                                            Safety-First Optimisation
                                        </h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                            Deterministic CP-SAT scheduler with hard safety constraints; every proposal
                                            needs human approval.
                                        </p>
                                    </div>

                                    <div className="mt-5 grid grid-cols-3 gap-2 rounded-md border border-border bg-surface p-3 text-center text-xs">
                                        <div className="rounded bg-green-bg/60 px-2 py-1.5">
                                            <p className="font-mono font-bold text-green">100%</p>
                                            <p className="text-[11px] text-ink-soft">Safety Rules</p>
                                        </div>
                                        <div className="rounded bg-blue-bg/60 px-2 py-1.5">
                                            <p className="font-mono font-bold text-blue">0</p>
                                            <p className="text-[11px] text-ink-soft">Auto-Exec</p>
                                        </div>
                                        <div className="rounded bg-paper px-2 py-1.5">
                                            <p className="font-mono font-bold text-ink">Audit</p>
                                            <p className="text-[11px] text-ink-soft">Sign-Off Log</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* 4. AI Assistant */}
                            <Card className="group border-t-2 border-t-navy-600 border-border bg-paper/70 transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-line hover:bg-surface hover:shadow-md">
                                <CardContent className="flex h-full flex-col justify-between p-6">
                                    <div>
                                        <div className="flex items-center justify-between">
                                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-blue-line bg-blue-bg">
                                                <Zap className="h-5 w-5 text-blue" aria-hidden="true" />
                                            </span>
                                            <Badge variant="outline" className="font-mono text-[11px] text-ink-soft">
                                                Explainable AI
                                            </Badge>
                                        </div>
                                        <h3 className="mt-4 text-lg font-semibold text-ink">AI Assistant</h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-muted">
                                            Ask about plans, priorities and blocking in plain language. Grounded in
                                            system data and RMOS documentation.
                                        </p>
                                    </div>

                                    <div className="mt-5 flex items-center justify-between gap-3 rounded-md border border-blue-line bg-blue-bg/40 p-3 text-xs">
                                        <div className="flex items-center gap-2 text-ink">
                                            <Bot className="h-4 w-4 shrink-0 text-blue" />
                                            <span className="font-medium">
                                                “Explain why BLK-204 is scheduled at 01:30”
                                            </span>
                                        </div>
                                        <span className="shrink-0 rounded bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-blue">
                                            Cited
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Interactive 12-Module Explorer Strip */}
                        <div
                            id="modules"
                            className="mt-10 scroll-mt-24 rounded-lg border border-border bg-paper p-5 sm:p-6"
                        >
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                <div>
                                    <h3 className="text-sm font-semibold uppercase tracking-wider text-ink">
                                        Inside the RMOS Workspace
                                    </h3>
                                    <p className="text-xs text-muted">
                                        Select any module to preview its role in the operational suite
                                    </p>
                                </div>
                                <span className="font-mono text-xs font-medium text-blue">
                                    12 Integrated Modules
                                </span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2">
                                {WORKSPACE_MODULES.map((mod) => {
                                    const active = selectedModule.name === mod.name;
                                    return (
                                        <button
                                            key={mod.name}
                                            type="button"
                                            onClick={() => setSelectedModule(mod)}
                                            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-all ${
                                                active
                                                    ? "border-navy-800 bg-navy-800 text-white shadow-xs"
                                                    : "border-border bg-surface text-ink-soft hover:border-blue-line hover:text-ink"
                                            }`}
                                        >
                                            <mod.icon className="h-3.5 w-3.5" aria-hidden="true" />
                                            {mod.name}
                                        </button>
                                    );
                                })}
                            </div>

                            <div key={selectedModule.name} className="mt-4 flex flex-col justify-between gap-2 rounded-md border border-border bg-surface px-4 py-3 sm:flex-row sm:items-center rmos-panel-in">
                                <div className="flex items-center gap-2.5">
                                    <selectedModule.icon className="h-4 w-4 shrink-0 text-blue" />
                                    <span className="text-sm font-semibold text-ink">{selectedModule.name}:</span>
                                    <span className="text-sm text-muted">{selectedModule.summary}</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => goTo("/login")}
                                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue hover:underline"
                                >
                                    Open in demo
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ---------------------------------------------------------- */}
                {/* Interactive Workflow Pipeline                              */}
                {/* ---------------------------------------------------------- */}
                <section id="workflow" className="scroll-mt-24 border-y border-border bg-paper py-14 sm:py-20">
                    <div className="rmos-container">
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                            <div className="max-w-2xl">
                                <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-blue">
                                    Operational Governance
                                </span>
                                <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                                    How the workflow runs
                                </h2>
                                <p className="mt-2.5 text-base text-muted">
                                    RMOS never executes work on its own. Click any stage below to inspect how proposals
                                    move from demand to human sign-off.
                                </p>
                            </div>
                            <span className="font-mono text-xs font-semibold text-blue">
                                Stage {WORKFLOW[activeStep].step} of 05
                            </span>
                        </div>

                        {/* Connected Progress Rail */}
                        <div className="mt-7 h-1.5 w-full overflow-hidden rounded-full bg-border">
                            <div
                                className="h-full rounded-full bg-blue transition-all duration-300"
                                style={{ width: `${((activeStep + 1) / WORKFLOW.length) * 100}%` }}
                            />
                        </div>

                        <ol className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-5">
                            {WORKFLOW.map((item, idx) => {
                                const isActive = activeStep === idx;
                                return (
                                    <li key={item.step}>
                                        <button
                                            type="button"
                                            onClick={() => setActiveStep(idx)}
                                            className={`flex h-full w-full flex-col rounded-lg border p-5 text-left transition-all ${
                                                isActive
                                                    ? "border-blue bg-surface shadow-md ring-1 ring-blue/20"
                                                    : "border-border bg-surface/80 hover:border-blue-line hover:bg-surface"
                                            }`}
                                        >
                                            <div className="flex w-full items-center justify-between">
                                                <span
                                                    className={`inline-flex h-7 items-center rounded px-2 font-mono text-xs font-bold ${
                                                        isActive
                                                            ? "bg-navy-800 text-white"
                                                            : "bg-blue-bg text-blue"
                                                    }`}
                                                >
                                                    {item.step}
                                                </span>
                                                {idx < WORKFLOW.length - 1 && (
                                                    <ChevronRight
                                                        className="hidden h-4 w-4 text-faint xl:block"
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </div>
                                            <h3 className="mt-3 text-base font-semibold text-ink">{item.title}</h3>
                                            <p className="mt-2 text-sm leading-relaxed text-muted">
                                                {item.description}
                                            </p>
                                        </button>
                                    </li>
                                );
                            })}
                        </ol>

                        {/* Selected Stage Inspector */}
                        <div key={activeStep} className="mt-5 grid grid-cols-1 items-center gap-4 rounded-lg border border-blue-line bg-surface p-5 sm:grid-cols-4 rmos-panel-in">
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                                    Selected Stage
                                </p>
                                <p className="mt-1 text-sm font-semibold text-ink">
                                    {WORKFLOW[activeStep].step} · {WORKFLOW[activeStep].title}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                                    Responsible Engine / Role
                                </p>
                                <p className="mt-1 text-sm font-medium text-ink-soft">
                                    {WORKFLOW[activeStep].actor}
                                </p>
                            </div>
                            <div>
                                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                                    Sample Workspace Output
                                </p>
                                <p className="mt-1 inline-block rounded border border-border bg-paper px-2.5 py-0.5 font-mono text-xs font-semibold text-blue">
                                    {WORKFLOW[activeStep].output}
                                </p>
                            </div>
                            <div className="flex sm:justify-end">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setActiveStep((prev) => (prev + 1) % WORKFLOW.length)}
                                    className="border-blue-line bg-blue-bg/40 text-blue hover:bg-blue-bg"
                                >
                                    Next Stage
                                    <ChevronRight className="ml-1 h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ---------------------------------------------------------- */}
                {/* Demo Workspace Launchpad                                   */}
                {/* ---------------------------------------------------------- */}
                <section id="demo-access" className="scroll-mt-24 bg-surface py-14 sm:py-20">
                    <div className="rmos-container">
                        <div className="grid grid-cols-1 items-center gap-8 rounded-lg border border-navy-700 bg-navy-900 p-6 text-white shadow-lg sm:p-10 lg:grid-cols-12">
                            <div className="lg:col-span-7">
                                <div className="inline-flex items-center gap-2 rounded-full border border-green-line/40 bg-green-bg/15 px-3 py-1 text-xs font-semibold text-green-line">
                                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                    Instant Sandbox Access
                                </div>
                                <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                                    Access the demo workspace
                                </h2>
                                <p className="mt-3 max-w-xl text-base leading-relaxed text-slate-300">
                                    No registration required. Sign in with the pre-seeded demonstration account to
                                    explore all 12 modules, run a CP-SAT planning cycle and query the AI assistant.
                                </p>

                                <ul className="mt-5 grid grid-cols-1 gap-2.5 text-sm text-slate-200 sm:grid-cols-2">
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-line" />
                                        Full 12-module workspace
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-line" />
                                        Interactive CP-SAT block planner
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-line" />
                                        Grounded AI Assistant
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircle2 className="h-4 w-4 shrink-0 text-green-line" />
                                        100% synthetic simulation data
                                    </li>
                                </ul>

                                <Button
                                    size="lg"
                                    onClick={() => goTo("/login")}
                                    className="mt-7 bg-white px-7 text-navy-900 hover:bg-slate-100"
                                >
                                    Access Demo Workspace
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </div>

                            <div className="rounded-lg border border-border bg-surface p-5 text-ink lg:col-span-5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-blue">
                                        <Activity className="h-4 w-4" aria-hidden="true" />
                                        <span className="text-sm font-semibold">Pre-configured credentials</span>
                                    </div>
                                    <span className="rounded bg-green-bg px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-green">
                                        Pre-filled
                                    </span>
                                </div>

                                <dl className="mt-4 space-y-3">
                                    <div className="flex items-center justify-between rounded-md border border-border bg-paper px-4 py-2.5">
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide text-muted">Username</dt>
                                            <dd className="font-mono text-base font-bold text-ink">admin</dd>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => copyCredential("admin", "user")}
                                            className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-blue-line hover:text-ink"
                                        >
                                            {copiedField === "user" ? (
                                                <>
                                                    <Check className="h-3.5 w-3.5 text-green" />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="h-3.5 w-3.5" />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between rounded-md border border-border bg-paper px-4 py-2.5">
                                        <div>
                                            <dt className="text-[11px] uppercase tracking-wide text-muted">Password</dt>
                                            <dd className="font-mono text-base font-bold text-ink">demo123</dd>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => copyCredential("demo123", "pass")}
                                            className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2.5 py-1 text-xs font-medium text-ink-soft transition-colors hover:border-blue-line hover:text-ink"
                                        >
                                            {copiedField === "pass" ? (
                                                <>
                                                    <Check className="h-3.5 w-3.5 text-green" />
                                                    Copied
                                                </>
                                            ) : (
                                                <>
                                                    <Copy className="h-3.5 w-3.5" />
                                                    Copy
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </dl>

                                <p className="mt-4 text-xs leading-relaxed text-muted">
                                    Credentials are pre-filled on the sign-in page. RMOS provides planning
                                    recommendations only — every action still requires human review before execution.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </main>

            {/* ------------------------------------------------------------ */}
            {/* Footer                                                       */}
            {/* ------------------------------------------------------------ */}
            <footer className="border-t border-navy-700 bg-navy-900 text-slate-300">
                <div className="rmos-container py-10">
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                        <div>
                            <div className="flex items-center gap-3">
                                <OfficialLogo className="h-9 w-9" />
                                <span className="text-lg font-bold text-white">RMOS</span>
                            </div>
                            <p className="mt-3 max-w-xs text-sm leading-relaxed">
                                Railway Maintenance Optimization System — deterministic planning, safety-first
                                optimisation and human approval.
                            </p>
                        </div>

                        <nav aria-label="Footer">
                            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-white">Explore</h2>
                            <ul className="mt-3 space-y-2 text-sm">
                                <li>
                                    <a href="#capabilities" className="hover:text-white hover:underline">
                                        Capabilities
                                    </a>
                                </li>
                                <li>
                                    <a href="#modules" className="hover:text-white hover:underline">
                                        Workspace Modules
                                    </a>
                                </li>
                                <li>
                                    <a href="#workflow" className="hover:text-white hover:underline">
                                        Workflow
                                    </a>
                                </li>
                            </ul>
                        </nav>

                        <nav aria-label="Workspace">
                            <h2 className="text-sm font-semibold uppercase tracking-[0.12em] text-white">
                                Workspace
                            </h2>
                            <ul className="mt-3 space-y-2 text-sm">
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => goTo("/login")}
                                        className="hover:text-white hover:underline"
                                    >
                                        Sign in
                                    </button>
                                </li>
                                <li>
                                    <button
                                        type="button"
                                        onClick={() => goTo("/dashboard")}
                                        className="hover:text-white hover:underline"
                                    >
                                        Dashboard
                                    </button>
                                </li>
                                <li className="text-slate-400">Registration is not available</li>
                            </ul>
                        </nav>
                    </div>

                    <div className="mt-9 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
                        <p>RMOS — Railway Maintenance Optimization System</p>
                        <p>Simulation environment · synthetic data only · no official railway endorsement</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
