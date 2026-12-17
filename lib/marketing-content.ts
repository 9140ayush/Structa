/**
 * lib/marketing-content.ts
 *
 * Single typed source of truth for all marketing copy, specs, metrics, plans,
 * FAQs, and footer links across app/(marketing)/page.tsx and /pricing.
 *
 * Strict policy: Every metric, capability, and answer is traced to /files documentation
 * and existing codebase behavior. Uncertain or unverified items carry TODO(verify).
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface MetricItem {
  id: string;
  target: number;
  prefix?: string;
  suffix?: string;
  displayText?: string;
  label: string;
  detail: string;
}

export interface MarqueeItem {
  id: string;
  label: string;
  iconName: string;
}

export interface BentoViewItem {
  id: string;
  title: string;
  outcome: string;
  description: string;
  badge: string;
  span: "lg" | "md" | "sm";
  animationKind:
    | "overview"
    | "graph3d"
    | "arch2d"
    | "explain"
    | "files"
    | "tech"
    | "flows"
    | "deps"
    | "health"
    | "modules"
    | "reading"
    | "story"
    | "copilot";
}

export interface HowItWorksStep {
  id: string;
  stepNumber: string;
  title: string;
  subtitle: string;
  description: string;
  codeHint: string;
  highlights: string[];
}

export interface HeatmapModuleSample {
  id: string;
  name: string;
  path: string;
  loc: number;
  complexity: number;
  dependents: number;
  inCycle: boolean;
  cyclePartner?: string;
  severity: "healthy" | "moderate" | "high";
}

export interface TrustItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  iconName: "shield" | "lock" | "key" | "webhook" | "globe" | "check";
}

export interface PricingTier {
  id: "free" | "pro" | "org";
  name: string;
  badge: string;
  price: string;
  period: string;
  description: string;
  highlighted?: boolean;
  ctaLabel: string;
  ctaHref: string;
  features: string[];
  limits: {
    repos: string;
    seats: string;
    aiQueries: string;
    snapshots: string;
  };
}

export interface PricingComparisonRow {
  category: string;
  name: string;
  free: string | boolean;
  pro: string | boolean;
  org: string | boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: "product" | "pricing";
  verifyNote?: string;
}

export const ANNOUNCEMENT_MESSAGES: readonly string[] = [
  "13 repository intelligence views built on one shared AST graph",
  "Explore any public GitHub repo instantly — zero sign-up needed",
  "Ask the codebase with real file citations backed by parsed modules",
  "Dark-first developer canvas with full WCAG AA light mode option",
];

export const MARKETING_NAV_LINKS: readonly NavItem[] = [
  { label: "Product", href: "/#views" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Explorer", href: "/explorer" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/#faq" },
];

export const HERO_CONTENT = {
  eyebrow: "Now with 13 repository intelligence views",
  headlineLine1: "See your codebase.",
  headlineLine2: "Understand its architecture.",
  subhead:
    "Structa turns any GitHub repository into a living 3D architecture map with AI explanations and an ask-the-codebase chat that cites real files.",
  primaryCta: { label: "Connect your repo", href: "/sign-up" },
  secondaryCta: { label: "Explore a public repo", href: "/explorer" },
  inputPrefix: "github.com/",
  inputPlaceholder: "owner/repo",
  inputButtonLabel: "Analyze",
  quickPicks: [
    { label: "facebook/react", value: "facebook/react" },
    { label: "vercel/next.js", value: "vercel/next.js" },
    { label: "tailwindlabs/tailwindcss", value: "tailwindlabs/tailwindcss" },
    { label: "expressjs/express", value: "expressjs/express" },
  ],
} as const;

export const METRICS_ITEMS: readonly MetricItem[] = [
  {
    id: "views",
    target: 13,
    label: "Intelligence views",
    detail: "Unified across one parsed repository graph",
  },
  {
    id: "signatures",
    target: 30,
    suffix: "+",
    label: "Tech signatures detected",
    detail: "Frameworks, runtimes, auth, AI & databases",
  },
  {
    id: "nodes",
    target: 500,
    suffix: "+",
    label: "Nodes with LOD scaling",
    detail: "3D WebGL graph stays responsive at scale",
  },
  {
    id: "speed",
    target: 60,
    prefix: "< ",
    suffix: "s",
    label: "First architecture map",
    detail: "For typical app-sized repos under 2,000 files",
  },
];

export const CAPABILITY_MARQUEE_ITEMS: readonly MarqueeItem[] = [
  { id: "c1", label: "3D Dependency Graph", iconName: "Box" },
  { id: "c2", label: "2D Architecture", iconName: "Layers" },
  { id: "c3", label: "AI Explanation", iconName: "Sparkles" },
  { id: "c4", label: "Circular Dependency Detection", iconName: "AlertTriangle" },
  { id: "c5", label: "Complexity Heatmap", iconName: "Flame" },
  { id: "c6", label: "Reading Path", iconName: "Compass" },
  { id: "c7", label: "Repository Story", iconName: "BookOpen" },
  { id: "c8", label: "Unified Search", iconName: "Search" },
  { id: "c9", label: "Module Explorer", iconName: "Puzzle" },
  { id: "c10", label: "Execution Flows", iconName: "Workflow" },
  { id: "c11", label: "Tech Stack", iconName: "Cpu" },
  { id: "c12", label: "Health Score", iconName: "HeartPulse" },
];

export const TECH_MARQUEE_ITEMS: readonly MarqueeItem[] = [
  { id: "t1", label: "Next.js", iconName: "Triangle" },
  { id: "t2", label: "TypeScript", iconName: "FileCode2" },
  { id: "t3", label: "React Three Fiber", iconName: "Orbit" },
  { id: "t4", label: "Clerk", iconName: "ShieldCheck" },
  { id: "t5", label: "MongoDB", iconName: "Database" },
  // TODO(verify): Both Google Gemini (primary runtime) and OpenAI (legacy/PRD) appear in the project.
  { id: "t6", label: "Gemini & OpenAI", iconName: "BrainCircuit" },
  { id: "t7", label: "Vercel", iconName: "Zap" },
  { id: "t8", label: "Stripe", iconName: "CreditCard" },
  { id: "t9", label: "Resend", iconName: "Mail" },
  { id: "t10", label: "Upstash", iconName: "Gauge" },
];

export const DEMO_VIDEO_CONTENT = {
  eyebrow: "Product Walkthrough",
  title: "See Structa in 60 seconds",
  subtitle:
    "Watch a public repository go from a pasted GitHub shorthand to an interactive 3D architecture map and cited AI explanation.",
  chromeUrl: "structa.app/repo/overview",
  chapters: [
    { id: "connect", label: "Connect", timestampSeconds: 0, durationLabel: "0:00" },
    { id: "map", label: "3D Map", timestampSeconds: 14, durationLabel: "0:14" },
    { id: "ask", label: "Ask", timestampSeconds: 38, durationLabel: "0:38" },
    { id: "health", label: "Health", timestampSeconds: 52, durationLabel: "0:52" },
  ],
} as const;

export const STORY_CONTENT = {
  eyebrow: "Why Structa exists",
  title: "Replace weeks of linear file reading",
  pains: [
    {
      title: "2 to 4 weeks to build a mental model",
      description:
        "New engineers open dozens of tabs just trying to trace how routes, middleware, and models actually connect.",
    },
    {
      title: "Stale onboarding wikis",
      description:
        "Architecture diagrams drift behind reality the moment a refactor merges, leaving maintainers answering the same questions.",
    },
    {
      title: "Hidden coupling & circular loops",
      description:
        "Without dependency topology and complexity heatmaps, brittle modules stay invisible until an outage or messy PR.",
    },
  ],
  solutionLabel: "Live parsed architecture",
  messyFiles: [
    "middleware.ts",
    "lib/github.ts",
    "models/Module.ts",
    "app/api/chat/route.ts",
    "lib/layout.ts",
    "lib/ai/summarize.ts",
    "hooks/use-chat-session.ts",
    "models/Repository.ts",
    "lib/intelligence.ts",
  ],
} as const;

export const BENTO_VIEWS_CONTENT: readonly BentoViewItem[] = [
  {
    id: "graph3d",
    title: "3D Dependency Graph",
    outcome: "How are all the parts connected?",
    description:
      "Interactive React Three Fiber spatial map sized by lines of code, colored by complexity, with edge particles and LOD above 500 nodes.",
    badge: "Signature View",
    span: "lg",
    animationKind: "graph3d",
  },
  {
    id: "overview",
    title: "Overview",
    outcome: "What am I looking at?",
    description:
      "Executive repository card with LOC, module counts, health score, entry points, and architecture summary.",
    badge: "Entry Surface",
    span: "md",
    animationKind: "overview",
  },
  {
    id: "architecture",
    title: "2D Architecture",
    outcome: "How is the system layered?",
    description:
      "Clean hierarchical breakdown of UI, API routes, core services, and database models without 3D navigation.",
    badge: "Hierarchy",
    span: "md",
    animationKind: "arch2d",
  },
  {
    id: "explanation",
    title: "AI Explanation",
    outcome: "What does the codebase do?",
    description:
      "Grounded system summaries with Technical and Beginner toggles, backed by AST metadata and module summaries.",
    badge: "Dual Mode",
    span: "md",
    animationKind: "explain",
  },
  {
    id: "copilot",
    title: "Repository Copilot",
    outcome: "Ask anything about the code.",
    description:
      "Streamed answers scoped to repo, module, or file context — clicking a citation jumps straight to the 3D node.",
    badge: "Cited Q&A",
    span: "md",
    animationKind: "copilot",
  },
  {
    id: "health",
    title: "Codebase Health",
    outcome: "Where are the risks?",
    description:
      "Deterministic 0–100 health score surfacing high-complexity hotspots, tight coupling, and circular dependencies.",
    badge: "Diagnostics",
    span: "sm",
    animationKind: "health",
  },
  {
    id: "dependencies",
    title: "Dependency Intelligence",
    outcome: "Which modules are critical hubs?",
    description:
      "Ranks most-depended-on files, identifies isolated modules, and exposes Tarjan circular import cycles.",
    badge: "Topology",
    span: "sm",
    animationKind: "deps",
  },
  {
    id: "flows",
    title: "Execution Flows",
    outcome: "What happens when a request runs?",
    description:
      "Traces paths from entry routes through controllers and services down to database models.",
    badge: "Request Paths",
    span: "sm",
    animationKind: "flows",
  },
  {
    id: "tech-stack",
    title: "Tech Stack",
    outcome: "What technologies power it?",
    description:
      "Matches 30+ framework, runtime, database, auth, and AI signatures with supporting file evidence.",
    badge: "30+ Signatures",
    span: "sm",
    animationKind: "tech",
  },
  {
    id: "files",
    title: "Files & Folders",
    outcome: "Where is everything located?",
    description:
      "Sortable tree and flat index with LOC, complexity scores, imports, and per-file summaries.",
    badge: "Index",
    span: "sm",
    animationKind: "files",
  },
  {
    id: "modules",
    title: "Module Explorer",
    outcome: "What does each module own?",
    description:
      "First-class inspection drawer showing imports, incoming dependents, complexity, and AI summary.",
    badge: "Deep Dive",
    span: "sm",
    animationKind: "modules",
  },
  {
    id: "reading-path",
    title: "Recommended Reading Path",
    outcome: "Where should a developer start?",
    description:
      "Ordered onboarding sequence from entry points to core business services and data layers.",
    badge: "Onboarding",
    span: "sm",
    animationKind: "reading",
  },
  {
    id: "story",
    title: "Repository Story",
    outcome: "How does the whole system fit?",
    description:
      "Human-readable architectural narrative tying entry points, integrations, and tradeoffs together.",
    badge: "Narrative",
    span: "sm",
    animationKind: "story",
  },
];

export const HOW_IT_WORKS_STEPS: readonly HowItWorksStep[] = [
  {
    id: "connect",
    stepNumber: "01",
    title: "Connect",
    subtitle: "GitHub OAuth or paste any public URL",
    description:
      "Link private organization repositories through Clerk GitHub OAuth or paste any public owner/repo shorthand into Explorer Mode with zero login.",
    codeHint: "POST /api/explorer/resolve → { canonicalKey }",
    highlights: [
      "Supports full GitHub URLs or owner/repo",
      "Validates public vs private boundaries upfront",
      "Reuses shared SHA cache when commits match",
    ],
  },
  {
    id: "parse",
    stepNumber: "02",
    title: "Parse",
    subtitle: "Import graph, LOC, complexity, health",
    description:
      "Structa fetches the repository file tree via Octokit, extracts JS/TS ESM and CommonJS imports, scores module complexity, and runs Tarjan cycle detection.",
    codeHint: "detectCycles(modules) → healthScore: 84/100",
    highlights: [
      "Deterministic JS/TS import-graph heuristics",
      "No AI bottleneck blocking graph generation",
      "Detects 30+ frameworks and infrastructure signatures",
    ],
  },
  {
    id: "map",
    stepNumber: "03",
    title: "Map",
    subtitle: "3D force-directed graph & 2D architecture",
    description:
      "Server-computed 3D coordinates render in React Three Fiber with complexity color ramps, particle-flow edges, and 12 synced 2D and diagnostic views.",
    codeHint: "GET /api/repos/[repoId]/graph → LOD ready",
    highlights: [
      "Interactive camera fly-to-node navigation",
      "LOD optimization kicks in beyond ~500 nodes",
      "Instant 2D layered hierarchy alternative",
    ],
  },
  {
    id: "ask",
    stepNumber: "04",
    title: "Ask",
    subtitle: "Grounded answers with clickable citations",
    description:
      "Query Repository Copilot or click a 3D node to ask focused questions. Every response streams in real time with clickable module pills.",
    codeHint: "POST /api/chat → [[path:middleware.ts]]",
    highlights: [
      "Scoped to Repo-Wide, Module, or File context",
      "Click a citation pill to focus that 3D node",
      "Never invents paths outside parsed modules",
    ],
  },
];

export const COPILOT_SAMPLE = {
  sampleBadge: "Sample Transcript — Structa Demo Repo",
  question: "Where are auth tokens validated?",
  answerSegments: [
    "Authentication and session token checks execute across two layers in this sample repository:\n\n1. Edge route protection intercepts incoming requests to workspace paths in ",
    "middleware.ts",
    " and returns HTTP 401 JSON for unauthenticated API calls.\n2. Server-side repository ownership and GitHub OAuth token resolution run inside ",
    "lib/repo-auth.ts",
    " and ",
    "lib/github.ts",
    " before any module source or graph data is returned.",
  ],
  citations: [
    { path: "middleware.ts", label: "middleware.ts", cluster: "Auth & Edge" },
    { path: "lib/repo-auth.ts", label: "lib/repo-auth.ts", cluster: "Auth & Edge" },
    { path: "lib/github.ts", label: "lib/github.ts", cluster: "GitHub API" },
  ],
} as const;

export const MODES_CONTENT = {
  eyebrow: "Two Modes, One Intelligence Engine",
  title: "Built for private teams and public open source",
  subtitle:
    "Switch seamlessly between authenticated team workspaces and instant public exploration — powered by the exact same parsing and 3D graph engine.",
  workspace: {
    label: "Workspace Mode",
    tagline: "Private team repositories, governance & history",
    highlights: [
      "Connect private & public GitHub repositories via Clerk OAuth",
      "Organization-isolated data with Admin, Editor & Viewer RBAC",
      "Versioned architecture snapshots & 3D commit diff views",
      "Sticky-note node annotations & contributor analytics timelines",
      "Automatic freshness sync & manual webhook triggers",
    ],
    badge: "Authenticated Org",
  },
  explorer: {
    label: "Explorer Mode",
    tagline: "Instant public GitHub analysis with zero sign-up",
    highlights: [
      "Paste any public GitHub URL or owner/repo shorthand",
      "Shared PublicRepository cache keyed by commit HEAD SHA",
      "No account creation needed to inspect 3D graphs & intelligence",
      "Real-time 5-stage indexing progress stepper on first visit",
      "Zero path to private workspace tokens or org metadata",
    ],
    badge: "Public Cache",
  },
} as const;

export const HEATMAP_SAMPLES: readonly HeatmapModuleSample[] = [
  {
    id: "m1",
    name: "sync/route.ts",
    path: "app/api/repos/[repoId]/sync/route.ts",
    loc: 412,
    complexity: 8.6,
    dependents: 4,
    inCycle: false,
    severity: "high",
  },
  {
    id: "m2",
    name: "parser.ts",
    path: "lib/parser.ts",
    loc: 285,
    complexity: 7.4,
    dependents: 6,
    inCycle: true,
    cyclePartner: "lib/intelligence.ts",
    severity: "high",
  },
  {
    id: "m3",
    name: "intelligence.ts",
    path: "lib/intelligence.ts",
    loc: 230,
    complexity: 6.1,
    dependents: 9,
    inCycle: true,
    cyclePartner: "lib/parser.ts",
    severity: "moderate",
  },
  {
    id: "m4",
    name: "summarize.ts",
    path: "lib/ai/summarize.ts",
    loc: 214,
    complexity: 4.8,
    dependents: 3,
    inCycle: false,
    severity: "moderate",
  },
  {
    id: "m5",
    name: "layout.ts",
    path: "lib/layout.ts",
    loc: 196,
    complexity: 5.4,
    dependents: 2,
    inCycle: false,
    severity: "moderate",
  },
  {
    id: "m6",
    name: "repo-auth.ts",
    path: "lib/repo-auth.ts",
    loc: 118,
    complexity: 2.9,
    dependents: 11,
    inCycle: false,
    severity: "healthy",
  },
  {
    id: "m7",
    name: "mongodb.ts",
    path: "lib/mongodb.ts",
    loc: 64,
    complexity: 1.8,
    dependents: 14,
    inCycle: false,
    severity: "healthy",
  },
  {
    id: "m8",
    name: "utils.ts",
    path: "lib/utils.ts",
    loc: 24,
    complexity: 1.1,
    dependents: 18,
    inCycle: false,
    severity: "healthy",
  },
];

export const TRUST_ITEMS: readonly TrustItem[] = [
  {
    id: "org-isolation",
    title: "Organization-Isolated Workspaces",
    description:
      "Every repository, module, snapshot, and chat session is scoped to your organization in MongoDB. Cross-tenant queries are rejected.",
    badge: "Multi-Tenant",
    iconName: "shield",
  },
  {
    id: "rbac",
    title: "Server-Side Role Enforcement",
    description:
      "Admin, Editor, and Viewer permissions from Clerk Organizations are enforced inside Route Handlers and Server Actions — never trusted from client state.",
    badge: "RBAC",
    iconName: "lock",
  },
  {
    id: "tokens",
    title: "Encrypted Private Tokens",
    description:
      "Private repository credentials follow AES-256 encryption specs at rest and never ship in client bundles or browser responses.",
    badge: "AES-256 Spec",
    iconName: "key",
  },
  {
    id: "webhooks",
    title: "Signature-Verified Webhooks",
    description:
      "Clerk and Stripe webhook receivers verify cryptographic signatures before touching database state.",
    badge: "Svix / HMAC",
    iconName: "webhook",
  },
  {
    id: "explorer-boundary",
    title: "Public-Only Explorer Isolation",
    description:
      "Explorer Mode validates public GitHub visibility before indexing and operates on a separate cache with zero access to private Workspace collections.",
    badge: "Zero Leakage",
    iconName: "globe",
  },
  {
    id: "citations",
    title: "Grounded AI with Real Citations",
    description:
      "Repository Copilot answers only from parsed module context and renders clickable file citations, preventing fabricated paths.",
    badge: "AST Grounded",
    iconName: "check",
  },
];

export const PRICING_TIERS: readonly PricingTier[] = [
  {
    id: "free",
    name: "Free",
    badge: "Individual",
    price: "$0",
    period: "forever",
    description: "Essential 3D repository visualization for individual open-source developers.",
    ctaLabel: "Get Started Free",
    ctaHref: "/sign-up",
    features: [
      "1 Connected Workspace Repository",
      "Unlimited Explorer Mode (Public Repos)",
      "Interactive 3D Dependency Graph",
      "Standard AI Module Summaries",
      "1 Developer Seat",
      "Community Support",
    ],
    limits: {
      repos: "1 Repo",
      seats: "1 Seat",
      aiQueries: "50 / day",
      snapshots: "3 Snapshots",
    },
  },
  {
    id: "pro",
    name: "Pro",
    badge: "Most Popular",
    price: "$29",
    period: "per month",
    description:
      "Advanced intelligence and architecture tracking for professional software engineers.",
    highlighted: true,
    ctaLabel: "Start Pro in Test Mode",
    ctaHref: "/sign-up",
    features: [
      "Up to 10 Private & Public Repositories",
      "Unlimited 3D Dependency Maps & LOD",
      "Grounded Ask-the-Codebase Chat with Citations",
      "Architecture Snapshots & 3D Visual Diffing",
      "Complexity Heatmap & Tarjan Cycle Detection",
      "Contributor Activity Timelines",
      "3 Team Seats included",
      "Priority Email Support",
    ],
    limits: {
      repos: "10 Repos",
      seats: "3 Seats",
      aiQueries: "500 / day",
      snapshots: "Unlimited",
    },
  },
  {
    id: "org",
    name: "Organization",
    badge: "Enterprise Ready",
    price: "$99",
    period: "per month",
    description: "Complete security, governance, RBAC, and audit controls for engineering teams.",
    ctaLabel: "Configure Organization",
    ctaHref: "/sign-up",
    features: [
      "Unlimited Repositories (Public & Private)",
      "Role-Based Access Control (Admin / Editor / Viewer)",
      "Encrypted Token Storage at Rest (AES-256)",
      "Organization Security Audit Logging",
      "Resend Email Architecture Alerts",
      "10 Team Seats included ($10/additional seat)",
      "Unlimited AI Queries & Snapshots",
    ],
    limits: {
      repos: "Unlimited",
      seats: "10 Seats included",
      aiQueries: "Unlimited",
      snapshots: "Unlimited",
    },
  },
];

export const PRICING_COMPARISON_ROWS: readonly PricingComparisonRow[] = [
  {
    category: "Repositories & Scale",
    name: "Public Repositories (Explorer)",
    free: "Unlimited",
    pro: "Unlimited",
    org: "Unlimited",
  },
  {
    category: "Repositories & Scale",
    name: "Private Workspace Repositories",
    free: "1 Repository",
    pro: "Up to 10",
    org: "Unlimited",
  },
  {
    category: "Repositories & Scale",
    name: "Included Team Seats",
    free: "1 Seat",
    pro: "3 Seats",
    org: "10 Seats ($10/extra)",
  },
  {
    category: "Architecture & Visuals",
    name: "Interactive 3D Dependency Graph (with LOD)",
    free: true,
    pro: true,
    org: true,
  },
  {
    category: "Architecture & Visuals",
    name: "13 Unified Repository Intelligence Views",
    free: true,
    pro: true,
    org: true,
  },
  {
    category: "Architecture & Visuals",
    name: "Tarjan Circular Import Detection & Heatmap",
    free: true,
    pro: true,
    org: true,
  },
  {
    category: "Architecture & Visuals",
    name: "Versioned Snapshots & 3D Visual Diffing",
    free: "3 Snapshots",
    pro: "Unlimited",
    org: "Unlimited",
  },
  {
    category: "AI & Grounding",
    name: "Grounded Ask-the-Codebase Copilot & Citations",
    free: "50 / day",
    pro: "500 / day",
    org: "Unlimited",
  },
  {
    category: "AI & Grounding",
    name: "Technical & Beginner AI Explanations",
    free: true,
    pro: true,
    org: true,
  },
  {
    category: "Governance & Security",
    name: "Role-Based Access Control (Admin/Editor/Viewer)",
    free: false,
    pro: false,
    org: true,
  },
  {
    category: "Governance & Security",
    name: "Organization Audit Logs & Resend Alerts",
    free: false,
    pro: false,
    org: true,
  },
];

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "languages",
    category: "product",
    question: "Which programming languages does Structa parse today?",
    answer:
      "The current release parses JavaScript and TypeScript repositories (.js, .jsx, .ts, .tsx, .mjs, .cjs), extracting both ES module and CommonJS imports alongside 30+ tech-stack signatures. Multi-language parsing (Python, Go, Rust) is scheduled on the post-MVP roadmap.",
  },
  {
    id: "private-repos",
    category: "product",
    question: "How does Structa handle private GitHub repositories?",
    answer:
      "Private repositories are available exclusively in Workspace Mode via Clerk GitHub OAuth and strict organization isolation in MongoDB. Explorer Mode validates repository visibility upfront and rejects private repositories before any indexing runs.",
  },
  {
    id: "indexing-time",
    category: "product",
    question: "How long does it take to generate a 3D map?",
    answer:
      "For typical app-sized repositories (under 2,000 files), initial parsing and 3D map generation typically complete in under a minute. AI module summaries populate asynchronously so the 3D graph renders without blocking.",
  },
  {
    id: "ai-grounding",
    category: "product",
    question: "How do AI grounding and file citations work?",
    answer:
      "Repository Copilot and AI Explanation pull from your repository's parsed modules, dependency edges, and complexity metadata rather than guessing generically. Answers attach clickable citation pills that highlight and fly to the referenced nodes in the 3D graph.",
    verifyNote:
      "TODO(verify): Runtime uses Google Gemini as primary AI provider with OpenAI compatibility; confirm final wording for launch.",
  },
  {
    id: "workspace-vs-explorer",
    category: "product",
    question: "What is the difference between Workspace Mode and Explorer Mode?",
    answer:
      "Explorer Mode lets anyone inspect any public GitHub repository with zero sign-up, backed by a shared SHA-keyed cache. Workspace Mode is for authenticated individuals and teams who want private repositories, snapshots, sticky-note annotations, analytics, and RBAC.",
  },
  {
    id: "billing-mode",
    category: "pricing",
    question: "How does billing work right now?",
    answer:
      "Stripe billing currently operates in Test Mode for safe evaluation without live credit card charges. Plan selection and upgrades are managed inside the Workspace Settings & Admin console.",
    verifyNote:
      "TODO(verify): Confirm final production Pro ($29) / Organization ($99) prices and automated Stripe checkout session endpoint before switching Stripe out of Test Mode.",
  },
  {
    id: "monorepos",
    category: "product",
    question: "Does Structa handle large repositories?",
    answer:
      "Repositories with over ~500 nodes automatically activate Level-of-Detail (LOD) optimization in the 3D scene to keep camera interaction smooth. Very large monorepos (10k+ files) remain a known MVP limit.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "3D Dependency Graph", href: "/#views" },
      { label: "How it works", href: "/#how-it-works" },
      { label: "Explorer Mode", href: "/explorer" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Capabilities",
    links: [
      { label: "Repository Copilot", href: "/#copilot-demo" },
      { label: "Complexity Heatmap", href: "/#health-demo" },
      { label: "Workspace vs Explorer", href: "/#modes" },
      { label: "Security & Trust", href: "/#trust" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Get started", href: "/sign-up" },
      { label: "Open dashboard", href: "/dashboard" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
] as const;
