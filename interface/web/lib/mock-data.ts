export type AgentStatus = "active" | "idle" | "spawning" | "error" | "stopped";

export interface Agent {
  id: string;
  callsign: string;
  role: string;
  type:
    | "coder"
    | "researcher"
    | "tester"
    | "architect"
    | "reviewer"
    | "coordinator"
    | "analyst"
    | "memory";
  status: AgentStatus;
  cpu: number;
  memory: number;
  tasksCompleted: number;
  tasksActive: number;
  uptimeMin: number;
  lastTask: string;
  sector: string;
  model: string;
  trust: number;
}

export const AGENTS: Agent[] = [
  {
    id: "agt-001",
    callsign: "Pathfinder-7",
    role: "Lead Architect",
    type: "architect",
    status: "active",
    cpu: 64,
    memory: 38,
    tasksCompleted: 1247,
    tasksActive: 3,
    uptimeMin: 4320,
    lastTask: "Designing habitat regolith filtration schema",
    sector: "Tharsis-A",
    model: "sonnet-4.6",
    trust: 0.98,
  },
  {
    id: "agt-002",
    callsign: "Vulcan-3",
    role: "Senior Coder",
    type: "coder",
    status: "active",
    cpu: 89,
    memory: 72,
    tasksCompleted: 3411,
    tasksActive: 5,
    uptimeMin: 7244,
    lastTask: "Patching oxygen-recycler firmware v2.18",
    sector: "Tharsis-A",
    model: "opus-4.7",
    trust: 0.96,
  },
  {
    id: "agt-003",
    callsign: "Orion-Δ",
    role: "Security Auditor",
    type: "reviewer",
    status: "active",
    cpu: 42,
    memory: 28,
    tasksCompleted: 892,
    tasksActive: 2,
    uptimeMin: 2018,
    lastTask: "Auditing comm relay packet integrity",
    sector: "Tharsis-B",
    model: "sonnet-4.6",
    trust: 0.99,
  },
  {
    id: "agt-004",
    callsign: "Cassini-12",
    role: "Test Engineer",
    type: "tester",
    status: "idle",
    cpu: 12,
    memory: 19,
    tasksCompleted: 2104,
    tasksActive: 0,
    uptimeMin: 9612,
    lastTask: "Verified rover EVA suite — 142/142 green",
    sector: "Utopia-1",
    model: "haiku-4.5",
    trust: 0.94,
  },
  {
    id: "agt-005",
    callsign: "Helios-9",
    role: "Field Researcher",
    type: "researcher",
    status: "active",
    cpu: 71,
    memory: 55,
    tasksCompleted: 487,
    tasksActive: 4,
    uptimeMin: 5180,
    lastTask: "Cross-referencing subsurface ice spectroscopy",
    sector: "Hellas-2",
    model: "opus-4.7",
    trust: 0.91,
  },
  {
    id: "agt-006",
    callsign: "Atlas-1",
    role: "Swarm Coordinator",
    type: "coordinator",
    status: "active",
    cpu: 33,
    memory: 41,
    tasksCompleted: 6321,
    tasksActive: 12,
    uptimeMin: 14400,
    lastTask: "Routing dust-storm forecast across mesh",
    sector: "Olympus-Core",
    model: "sonnet-4.6",
    trust: 0.97,
  },
  {
    id: "agt-007",
    callsign: "Nyx-22",
    role: "Memory Specialist",
    type: "memory",
    status: "spawning",
    cpu: 18,
    memory: 4,
    tasksCompleted: 0,
    tasksActive: 1,
    uptimeMin: 2,
    lastTask: "Initializing HNSW index — 12,847 vectors",
    sector: "Olympus-Core",
    model: "haiku-4.5",
    trust: 0.85,
  },
  {
    id: "agt-008",
    callsign: "Ares-77",
    role: "Telemetry Analyst",
    type: "analyst",
    status: "active",
    cpu: 51,
    memory: 33,
    tasksCompleted: 1903,
    tasksActive: 2,
    uptimeMin: 3801,
    lastTask: "Solar collector output regression analysis",
    sector: "Tharsis-B",
    model: "sonnet-4.6",
    trust: 0.93,
  },
  {
    id: "agt-009",
    callsign: "Calypso-4",
    role: "Frontend Coder",
    type: "coder",
    status: "active",
    cpu: 58,
    memory: 47,
    tasksCompleted: 712,
    tasksActive: 3,
    uptimeMin: 1822,
    lastTask: "Refactoring habitat HVAC control panel UI",
    sector: "Utopia-1",
    model: "sonnet-4.6",
    trust: 0.92,
  },
  {
    id: "agt-010",
    callsign: "Drake-66",
    role: "Bug Hunter",
    type: "tester",
    status: "error",
    cpu: 0,
    memory: 12,
    tasksCompleted: 449,
    tasksActive: 0,
    uptimeMin: 0,
    lastTask: "Crash: out-of-memory in regolith simulation",
    sector: "Hellas-2",
    model: "haiku-4.5",
    trust: 0.7,
  },
  {
    id: "agt-011",
    callsign: "Lyra-19",
    role: "Documentation",
    type: "researcher",
    status: "idle",
    cpu: 7,
    memory: 14,
    tasksCompleted: 312,
    tasksActive: 0,
    uptimeMin: 8801,
    lastTask: "Indexed 47 mission ADRs",
    sector: "Olympus-Core",
    model: "haiku-4.5",
    trust: 0.96,
  },
  {
    id: "agt-012",
    callsign: "Phobos-3",
    role: "Ops Reviewer",
    type: "reviewer",
    status: "stopped",
    cpu: 0,
    memory: 0,
    tasksCompleted: 1187,
    tasksActive: 0,
    uptimeMin: 0,
    lastTask: "Stood down for routine recalibration",
    sector: "Tharsis-A",
    model: "sonnet-4.6",
    trust: 0.9,
  },
];

export interface MemoryEntry {
  id: string;
  namespace: string;
  type: "user" | "feedback" | "project" | "reference" | "pattern" | "trajectory";
  title: string;
  body: string;
  similarity?: number;
  tags: string[];
  createdAt: string;
  ttlMin?: number;
  vectorDim: number;
  source: string;
}

export const MEMORY: MemoryEntry[] = [
  {
    id: "mem-001",
    namespace: "collaboration",
    type: "project",
    title: "Habitat-3 oxygen recycler — root cause",
    body:
      "Failure mode traced to silicate dust ingress through HEPA bypass at fan stage 2. Replaced gasket batch B-47. Monitored 72h, nominal. Recommended weekly inspection until next dust season.",
    similarity: 0.94,
    tags: ["habitat", "incident", "oxygen", "root-cause"],
    createdAt: "2026-05-11T14:08:22Z",
    vectorDim: 384,
    source: "Vulcan-3",
  },
  {
    id: "mem-002",
    namespace: "patterns",
    type: "pattern",
    title: "Dust-storm forecast preemptive shutdown",
    body:
      "When PM2.5 exceeds 320 µg/m³ AND wind delta > 14 m/s within 6h window → command swarm to enter LOW-POWER mode and retract solar arrays. 6 prior successful invocations.",
    similarity: 0.92,
    tags: ["weather", "automation", "playbook"],
    createdAt: "2026-04-29T03:11:00Z",
    vectorDim: 384,
    source: "Atlas-1",
  },
  {
    id: "mem-003",
    namespace: "feedback",
    type: "feedback",
    title: "Commander prefers terse status updates",
    body:
      "Commander explicitly requested no narrative summaries — bullet points, KPIs, deltas. Why: tactical decisions under comm delay. How to apply: any operational report.",
    tags: ["preference", "comms"],
    createdAt: "2026-05-01T19:42:11Z",
    vectorDim: 384,
    source: "MERIDIAN",
  },
  {
    id: "mem-004",
    namespace: "trajectory",
    type: "trajectory",
    title: "Rover EVA — Hellas crater traverse",
    body:
      "Steps: depart Olympus → Sol 1241, refuel Hellas-2 cache → 1243, sample collection grid 4B → 1244-46, return → 1248. Outcome: SUCCESS. 12 samples bagged, no anomalies.",
    similarity: 0.81,
    tags: ["rover", "eva", "hellas", "success"],
    createdAt: "2026-04-22T08:30:00Z",
    vectorDim: 384,
    source: "Helios-9",
  },
  {
    id: "mem-005",
    namespace: "claude-memories",
    type: "user",
    title: "Commander role profile",
    body:
      "12y aerospace, ex-ISS flight director. Strong in systems engineering, light on ML. Prefers framing complex AI behaviors as deterministic state machines when explaining.",
    tags: ["profile", "commander"],
    createdAt: "2026-03-14T11:00:00Z",
    vectorDim: 384,
    source: "MERIDIAN",
  },
  {
    id: "mem-006",
    namespace: "patterns",
    type: "pattern",
    title: "Code review escalation rule",
    body:
      "If reviewer flags ≥3 security findings on the same PR → escalate to Orion-Δ for second pass. Why: caught 4 latent CVEs in Q1.",
    similarity: 0.78,
    tags: ["security", "review", "escalation"],
    createdAt: "2026-03-30T15:18:55Z",
    vectorDim: 384,
    source: "Orion-Δ",
  },
  {
    id: "mem-007",
    namespace: "reference",
    type: "reference",
    title: "Mission ops handbook — sect. 7 (comm blackouts)",
    body:
      "During comm blackouts > 20 min: agents fall back to RAFT consensus; coordinator-elect Atlas-1 holds authoritative state until link resumes. Re-sync via gossip on reconnect.",
    tags: ["protocol", "consensus", "comms"],
    createdAt: "2026-02-12T09:00:00Z",
    vectorDim: 384,
    source: "ops-handbook",
  },
  {
    id: "mem-008",
    namespace: "collaboration",
    type: "project",
    title: "Solar array tilt optimization study",
    body:
      "12-week study: dynamic tilt (Δ-6°/+8°) yielded +11.4% daily harvest vs fixed. Trade-off: 3.1% more actuator wear. Recommended implementation Sol 1280.",
    similarity: 0.88,
    tags: ["solar", "optimization", "study"],
    createdAt: "2026-05-09T22:14:00Z",
    ttlMin: 43200,
    vectorDim: 384,
    source: "Ares-77",
  },
  {
    id: "mem-009",
    namespace: "trajectory",
    type: "trajectory",
    title: "Failed: regolith printer calibration v3",
    body:
      "Attempted layer-height 0.08mm at -45°C ambient. Result: 14/20 prints failed adhesion. Verdict: FAILURE. Pattern stored — do not retry below -30°C without preheat.",
    similarity: 0.69,
    tags: ["3d-print", "failure", "regolith"],
    createdAt: "2026-04-04T17:00:00Z",
    vectorDim: 384,
    source: "Vulcan-3",
  },
  {
    id: "mem-010",
    namespace: "claude-memories",
    type: "user",
    title: "Auto-import pipeline status",
    body:
      "Session-start hook bridges Claude Code md files to AgentDB with ONNX 384-dim embeddings. Last full reindex Sol 1244 — 12,847 vectors, 23ms median query.",
    tags: ["bridge", "agentdb", "embeddings"],
    createdAt: "2026-05-10T06:00:00Z",
    vectorDim: 384,
    source: "Nyx-22",
  },
];
