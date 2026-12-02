// Data model. Held in one JSON file for now (see docs/decisions/0003); a database replaces it later.

export type EngagementType = "consulting" | "programme" | "implementation";
export type Effort = "low" | "medium" | "high" | "xhigh" | "max";
export type AgentStatus = "Draft" | "Testing" | "Active" | "Paused" | "Retired";
export type AgentKind = "orchestrator" | "specialist" | "shared";

export interface Person {
  id: string;
  name: string;
  title: string;
  admin: boolean;
}

export interface Stakeholder {
  id: string;
  name: string;
  role: string;
  notes: string;
}

export interface Client {
  id: string;
  name: string;
  sector: string;
  website: string;
  summary: string;
  ownerId: string; // the partner who owns the relationship
  stakeholders: Stakeholder[];
  createdAt: string;
}

// ---------- Lifecycle: stages > steps > activities and outputs ----------

/** prep = get ready, run = the session or work itself, feed-back = take what came out back in */
export type ActivityPhase = "prep" | "run" | "feed-back";

export interface Activity {
  id: string;
  name: string;
  description: string;
  phase: ActivityPhase;
  agentIds: string[]; // specialists attached to this activity
  outputIds: string[]; // outputs this activity produces
}

export interface OutputDef {
  id: string;
  name: string;
  description: string;
  clientFacing: boolean; // published in the client view once approved
  producerAgentId: string | null; // the agent that drafts it; null = people only
  supportingAgentIds: string[]; // other agents that contribute
  reviewerId: string | null; // the named person who signs it off
  inputOutputIds: string[]; // composite outputs: what it is built from
}

export interface Step {
  id: string;
  name: string;
  description: string;
  activities: Activity[];
  outputs: OutputDef[];
}

export interface Stage {
  id: string;
  name: string;
  orchestratorId: string | null;
  cycles: boolean; // repeats in cycles (Sustain)
  steps: Step[];
}

/** A reusable starting point for projects: the lifecycle with default specialists. */
export interface Template {
  id: string;
  name: string;
  engagementType: EngagementType;
  description: string;
  stages: Stage[];
  updatedAt: string;
}

export interface ProjectMember { personId: string; role: string }

export interface Project {
  id: string;
  clientId: string;
  name: string;
  engagementType: EngagementType;
  summary: string;
  templateId: string | null; // where its lifecycle was copied from
  stages: Stage[]; // the project's own copy, edited freely
  team: ProjectMember[];
  status: "setting-up" | "active" | "completed";
  budget: number; // USD per month across all agents
  createdAt: string;
}

// ---------- Agents ----------

export type KnowledgeKind = "principle" | "method" | "playbook" | "example" | "reference";

export interface KnowledgeItem {
  id: string;
  title: string;
  kind: KnowledgeKind;
  content: string; // the text the agent reads
  addedBy: string;
  addedAt: string;
}

export interface Example {
  id: string;
  title: string;
  quality: "good" | "poor"; // a model answer, or one to learn from
  content: string;
  note: string; // why it is good or poor
  addedBy: string;
  addedAt: string;
}

export interface FeedbackNote {
  id: string;
  by: string;
  at: string;
  text: string;
  applied: boolean; // folded into the instructions
}

export interface AgentVersion { version: number; at: string; by: string; note: string }

export interface TestRun {
  id: string;
  at: string;
  by: string;
  brief: string;
  output: string;
  live: boolean;
  model: string;
  costUsd: number;
  score?: number; // 1 to 5, from the person who ran it
}

export interface Agent {
  id: string; // kebab-case, unique across the bench
  name: string;
  kind: AgentKind;
  group: string; // bench group: Research, Discovery ...
  purpose: string;
  status: AgentStatus;
  version: number;
  // The contract the orchestrator reads
  inputs: string[];
  outputs: string[];
  tools: string[];
  reviewerId: string | null;
  // Training
  instructions: string;
  knowledge: KnowledgeItem[];
  examples: Example[];
  rubric: string[];
  feedback: FeedbackNote[];
  // Runtime
  model: string;
  effort: Effort;
  monthlyBudget: number; // USD
  versions: AgentVersion[];
  tests: TestRun[];
}

export interface ModelInfo { id: string; name: string; inPerM: number; outPerM: number; note: string }

export interface AuditEntry { at: string; by: string; what: string }

export interface State {
  seedVersion: number;
  seededAt: string;
  firmName: string;
  people: Person[];
  clients: Client[];
  projects: Project[];
  templates: Template[];
  agents: Agent[];
  groups: string[]; // bench groups in display order
  tools: string[]; // connectable tools an agent can use
  models: ModelInfo[];
  audit: AuditEntry[];
}
