import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { Stage, State } from "./types";
import { buildSeed, SEED_VERSION } from "./seed";

// One JSON file holds all state for now (ADR 0003). Git-ignored: real client set-up never enters Git.
const DATA_FILE = path.resolve(process.cwd(), process.env.DATA_FILE || ".data/state.json");

const g = globalThis as unknown as { __ccState?: State };

export function getState(): State {
  if (g.__ccState) return g.__ccState;
  let s: State | null = null;
  if (fs.existsSync(DATA_FILE)) {
    const saved = JSON.parse(fs.readFileSync(DATA_FILE, "utf8")) as State;
    if (saved.seedVersion === SEED_VERSION) s = saved;
  }
  g.__ccState = s ?? buildSeed();
  save();
  return g.__ccState;
}

export function save() {
  if (!g.__ccState) return;
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(g.__ccState, null, 1));
}

export function mutate<T>(fn: (s: State) => T): T {
  const s = getState();
  const r = fn(s);
  save();
  return r;
}

export function resetState() {
  g.__ccState = buildSeed();
  save();
}

// ---------- read helpers ----------
export const personById = (s: State, id: string | null | undefined) => s.people.find((p) => p.id === id);
export const agentById = (s: State, id: string | null | undefined) => s.agents.find((a) => a.id === id);
export const clientById = (s: State, id: string) => s.clients.find((c) => c.id === id);
export const projectById = (s: State, id: string) => s.projects.find((p) => p.id === id);
export const templateById = (s: State, id: string) => s.templates.find((t) => t.id === id);

/** Every place an agent is used: activities, outputs and orchestrator roles, across templates and projects. */
export function agentUsage(s: State, agentId: string) {
  const rows: { where: string; href: string; container: string; stage: string; step: string; as: string }[] = [];
  const scan = (stages: Stage[], container: string, href: string) => {
    for (const st of stages) {
      if (st.orchestratorId === agentId) rows.push({ where: container, href, container, stage: st.name, step: "", as: "Orchestrator" });
      for (const sp of st.steps) {
        for (const a of sp.activities) if (a.agentIds.includes(agentId)) rows.push({ where: container, href, container, stage: st.name, step: sp.name, as: `Activity: ${a.name}` });
        for (const o of sp.outputs) {
          if (o.producerAgentId === agentId) rows.push({ where: container, href, container, stage: st.name, step: sp.name, as: `Drafts: ${o.name}` });
          if (o.supportingAgentIds.includes(agentId)) rows.push({ where: container, href, container, stage: st.name, step: sp.name, as: `Supports: ${o.name}` });
        }
      }
    }
  };
  for (const t of s.templates) scan(t.stages, `Template · ${t.name}`, `/admin/templates/${t.id}`);
  for (const p of s.projects) scan(p.stages, `Project · ${p.name}`, `/admin/projects/${p.id}`);
  return rows;
}
