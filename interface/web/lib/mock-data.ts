// Legacy mock-data stub. Task 8 replaces the agent system with functional
// agents (Stock Analyst, Trading Strategist, Code Assistant, Research). The
// types here remain so the placeholder /agents view compiles until then.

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

export const AGENTS: Agent[] = [];
