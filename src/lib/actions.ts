"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { agentById, getState, mutate, resetState } from "./store";
import { STAGE_LIBRARY } from "./seed";
import { runAgentTest } from "./ai";
import type { Activity, ActivityPhase, Agent, Effort, EngagementType, Example, KnowledgeKind, OutputDef, Stage, State, Step } from "./types";
import { nowIso, slug, uid } from "./util";

// Sign-in comes later; for now every change is made as Sam.
const ME = "sam";

function audit(s: State, what: string) {
  s.audit.unshift({ at: nowIso(), by: ME, what });
  s.audit = s.audit.slice(0, 300);
}
const clean = (v: FormDataEntryValue | null) => String(v ?? "").trim();

// ---------- clients ----------

export async function createClient(fd: FormData) {
  const name = clean(fd.get("name"));
  if (!name) throw new Error("Give the client a name.");
  const id = mutate((s) => {
    let id = slug(name) || uid("client");
    if (s.clients.some((c) => c.id === id)) id = `${id}-${Date.now().toString(36).slice(-4)}`;
    s.clients.push({ id, name, sector: clean(fd.get("sector")), website: clean(fd.get("website")), summary: clean(fd.get("summary")), ownerId: clean(fd.get("ownerId")) || ME, stakeholders: [], createdAt: nowIso() });
    audit(s, `Client set up: ${name}`);
    return id;
  });
  redirect(`/admin/clients/${id}`);
}

export async function updateClient(id: string, patch: { name?: string; sector?: string; website?: string; summary?: string; ownerId?: string }) {
  mutate((s) => {
    const c = s.clients.find((x) => x.id === id);
    if (!c) return;
    Object.assign(c, patch);
    audit(s, `Client details updated: ${c.name}`);
  });
  revalidatePath(`/admin/clients/${id}`);
}

export async function addStakeholder(clientId: string, fd: FormData) {
  const name = clean(fd.get("name"));
  if (!name) return;
  mutate((s) => {
    const c = s.clients.find((x) => x.id === clientId);
    c?.stakeholders.push({ id: uid("sh"), name, role: clean(fd.get("role")), notes: clean(fd.get("notes")) });
  });
  revalidatePath(`/admin/clients/${clientId}`);
}

export async function removeStakeholder(clientId: string, stakeholderId: string) {
  mutate((s) => {
    const c = s.clients.find((x) => x.id === clientId);
    if (c) c.stakeholders = c.stakeholders.filter((x) => x.id !== stakeholderId);
  });
  revalidatePath(`/admin/clients/${clientId}`);
}

// ---------- projects ----------

/** Copy stages with fresh ids so a project never shares objects with its template. */
function cloneStages(stages: Stage[]): Stage[] {
  const map = new Map<string, string>();
  const fresh = (old: string, p: string) => { const n = uid(p); map.set(old, n); return n; };
  const copy: Stage[] = JSON.parse(JSON.stringify(stages));
  for (const st of copy) {
    st.id = fresh(st.id, "st");
    for (const sp of st.steps) {
      sp.id = fresh(sp.id, "s");
      for (const o of sp.outputs) o.id = fresh(o.id, "o");
      for (const a of sp.activities) a.id = fresh(a.id, "a");
    }
  }
  for (const st of copy) for (const sp of st.steps) {
    for (const o of sp.outputs) o.inputOutputIds = o.inputOutputIds.map((x) => map.get(x) ?? x);
    for (const a of sp.activities) a.outputIds = a.outputIds.map((x) => map.get(x) ?? x);
  }
  return copy;
}

export async function createProject(clientId: string, fd: FormData) {
  const name = clean(fd.get("name"));
  if (!name) throw new Error("Give the project a name.");
  const templateId = clean(fd.get("templateId"));
  const id = mutate((s) => {
    const t = s.templates.find((x) => x.id === templateId);
    let id = slug(`${clientId}-${name}`);
    if (s.projects.some((p) => p.id === id)) id = `${id}-${Date.now().toString(36).slice(-4)}`;
    s.projects.push({
      id, clientId, name,
      engagementType: (clean(fd.get("engagementType")) as EngagementType) || t?.engagementType || "consulting",
      summary: clean(fd.get("summary")),
      templateId: t?.id ?? null,
      stages: t ? cloneStages(t.stages) : [],
      team: [{ personId: ME, role: "Lead" }],
      status: "setting-up",
      budget: Number(fd.get("budget")) || 300,
      createdAt: nowIso(),
    });
    audit(s, `Project set up: ${name}${t ? ` from ${t.name}` : ""}`);
    return id;
  });
  redirect(`/admin/projects/${id}`);
}

export async function updateProject(id: string, patch: { name?: string; summary?: string; status?: "setting-up" | "active" | "completed"; budget?: number; engagementType?: EngagementType }) {
  mutate((s) => {
    const p = s.projects.find((x) => x.id === id);
    if (!p) return;
    Object.assign(p, patch);
    audit(s, `Project updated: ${p.name}`);
  });
  revalidatePath(`/admin/projects/${id}`);
}

export async function setProjectTeam(id: string, team: { personId: string; role: string }[]) {
  mutate((s) => {
    const p = s.projects.find((x) => x.id === id);
    if (p) p.team = team;
  });
  revalidatePath(`/admin/projects/${id}`);
}

// ---------- templates ----------

export async function createTemplate(fd: FormData) {
  const name = clean(fd.get("name"));
  if (!name) throw new Error("Give the template a name.");
  const fromProject = clean(fd.get("fromProjectId"));
  const id = mutate((s) => {
    const p = s.projects.find((x) => x.id === fromProject);
    const id = `tpl-${slug(name)}-${Date.now().toString(36).slice(-4)}`;
    s.templates.push({ id, name, engagementType: (clean(fd.get("engagementType")) as EngagementType) || p?.engagementType || "consulting", description: clean(fd.get("description")), stages: p ? cloneStages(p.stages) : [], updatedAt: nowIso() });
    audit(s, `Template created: ${name}${p ? ` from ${p.name}` : ""}`);
    return id;
  });
  redirect(`/admin/templates/${id}`);
}

export async function updateTemplate(id: string, patch: { name?: string; description?: string; engagementType?: EngagementType }) {
  mutate((s) => {
    const t = s.templates.find((x) => x.id === id);
    if (t) { Object.assign(t, patch); t.updatedAt = nowIso(); }
  });
  revalidatePath(`/admin/templates/${id}`);
}

// ---------- the lifecycle editor (shared by templates and projects) ----------

export type Container = { kind: "template" | "project"; id: string };

export type LifecycleOp =
  | { op: "addStage"; name: string }
  | { op: "updateStage"; stageId: string; name?: string; orchestratorId?: string | null; cycles?: boolean }
  | { op: "moveStage"; stageId: string; dir: -1 | 1 }
  | { op: "removeStage"; stageId: string }
  | { op: "addStep"; stageId: string; name: string }
  | { op: "updateStep"; stepId: string; name?: string; description?: string }
  | { op: "removeStep"; stepId: string }
  | { op: "addActivity"; stepId: string; name: string; phase: ActivityPhase }
  | { op: "updateActivity"; activityId: string; patch: Partial<Omit<Activity, "id">> }
  | { op: "removeActivity"; activityId: string }
  | { op: "addOutput"; stepId: string; name: string }
  | { op: "updateOutput"; outputId: string; patch: Partial<Omit<OutputDef, "id">> }
  | { op: "removeOutput"; outputId: string };

function stagesOf(s: State, c: Container): Stage[] | undefined {
  return c.kind === "template" ? s.templates.find((t) => t.id === c.id)?.stages : s.projects.find((p) => p.id === c.id)?.stages;
}
const allSteps = (stages: Stage[]) => stages.flatMap((st) => st.steps);
const findStep = (stages: Stage[], id: string) => allSteps(stages).find((x) => x.id === id);

export async function editLifecycle(c: Container, o: LifecycleOp) {
  mutate((s) => {
    const stages = stagesOf(s, c);
    if (!stages) throw new Error("Not found");
    switch (o.op) {
      case "addStage": {
        const lib = STAGE_LIBRARY.find((x) => x.name.toLowerCase() === o.name.trim().toLowerCase());
        stages.push({
          id: uid("st"), name: o.name.trim() || "New stage", orchestratorId: null, cycles: lib?.cycles ?? false,
          steps: (lib?.steps ?? []).map((sp): Step => ({ id: uid("s"), name: sp.name, description: sp.description, activities: [], outputs: [] })),
        });
        break;
      }
      case "updateStage": {
        const st = stages.find((x) => x.id === o.stageId);
        if (!st) break;
        if (o.name !== undefined) st.name = o.name;
        if (o.orchestratorId !== undefined) st.orchestratorId = o.orchestratorId;
        if (o.cycles !== undefined) st.cycles = o.cycles;
        break;
      }
      case "moveStage": {
        const i = stages.findIndex((x) => x.id === o.stageId);
        const j = i + o.dir;
        if (i < 0 || j < 0 || j >= stages.length) break;
        [stages[i], stages[j]] = [stages[j], stages[i]];
        break;
      }
      case "removeStage": {
        const i = stages.findIndex((x) => x.id === o.stageId);
        if (i >= 0) stages.splice(i, 1);
        break;
      }
      case "addStep": {
        stages.find((x) => x.id === o.stageId)?.steps.push({ id: uid("s"), name: o.name.trim() || "New step", description: "", activities: [], outputs: [] });
        break;
      }
      case "updateStep": {
        const sp = findStep(stages, o.stepId);
        if (!sp) break;
        if (o.name !== undefined) sp.name = o.name;
        if (o.description !== undefined) sp.description = o.description;
        break;
      }
      case "removeStep": {
        for (const st of stages) st.steps = st.steps.filter((x) => x.id !== o.stepId);
        break;
      }
      case "addActivity": {
        findStep(stages, o.stepId)?.activities.push({ id: uid("a"), name: o.name.trim() || "New activity", description: "", phase: o.phase, agentIds: [], outputIds: [] });
        break;
      }
      case "updateActivity": {
        const a = allSteps(stages).flatMap((x) => x.activities).find((x) => x.id === o.activityId);
        if (a) Object.assign(a, o.patch);
        break;
      }
      case "removeActivity": {
        for (const sp of allSteps(stages)) sp.activities = sp.activities.filter((x) => x.id !== o.activityId);
        break;
      }
      case "addOutput": {
        findStep(stages, o.stepId)?.outputs.push({ id: uid("o"), name: o.name.trim() || "New output", description: "", clientFacing: true, producerAgentId: null, supportingAgentIds: [], reviewerId: ME, inputOutputIds: [] });
        break;
      }
      case "updateOutput": {
        const out = allSteps(stages).flatMap((x) => x.outputs).find((x) => x.id === o.outputId);
        if (out) Object.assign(out, o.patch);
        break;
      }
      case "removeOutput": {
        for (const sp of allSteps(stages)) {
          sp.outputs = sp.outputs.filter((x) => x.id !== o.outputId);
          for (const a of sp.activities) a.outputIds = a.outputIds.filter((x) => x !== o.outputId);
          for (const out of sp.outputs) out.inputOutputIds = out.inputOutputIds.filter((x) => x !== o.outputId);
        }
        break;
      }
    }
    if (c.kind === "template") { const t = s.templates.find((x) => x.id === c.id); if (t) t.updatedAt = nowIso(); }
  });
  revalidatePath(c.kind === "template" ? `/admin/templates/${c.id}` : `/admin/projects/${c.id}`);
}

// ---------- agents ----------

export async function createAgent(fd: FormData) {
  const name = clean(fd.get("name"));
  const purpose = clean(fd.get("purpose"));
  if (!name || !purpose) throw new Error("An agent needs a name and a one-line purpose.");
  const id = mutate((s) => {
    let id = slug(name);
    if (s.agents.some((a) => a.id === id)) id = `${id}-${Date.now().toString(36).slice(-4)}`;
    const a: Agent = {
      id, name, purpose,
      kind: (clean(fd.get("kind")) as Agent["kind"]) || "specialist",
      group: clean(fd.get("group")) || "Research",
      status: "Draft",
      version: 1,
      inputs: [], outputs: [], tools: ["Read client hub", "Read project hub"],
      reviewerId: ME,
      instructions: `You are the ${name} agent on a small senior consulting team. ${purpose}\n\nWork only from the client hub, the project hub and the firm knowledge you are given. Cite every claim with its source. If the sources do not support a point, say what is missing instead of guessing. Write in plain British English, short sentences. End with what the reviewer should check.`,
      knowledge: [], examples: [], feedback: [],
      rubric: ["Grounded in the sources, every claim cited", "Insight, not description", "Clear so-what for the client", "Plain British English, right length"],
      model: "claude-opus-5-5", effort: "medium", monthlyBudget: 40,
      versions: [{ version: 1, at: nowIso(), by: ME, note: "Created" }],
      tests: [],
    };
    s.agents.push(a);
    if (!s.groups.includes(a.group)) s.groups.push(a.group);
    audit(s, `Agent added: ${name}`);
    return id;
  });
  redirect(`/admin/agents/${id}`);
}

/** Changes to what an agent does or knows create a new version, so test scores stay comparable. */
function bump(a: Agent, note: string) {
  a.version += 1;
  a.versions.push({ version: a.version, at: nowIso(), by: ME, note });
}

type AgentPatch = Partial<Pick<Agent, "name" | "purpose" | "group" | "kind" | "status" | "inputs" | "outputs" | "tools" | "reviewerId" | "instructions" | "rubric" | "model" | "effort" | "monthlyBudget">>;
const TRAINING_FIELDS: (keyof AgentPatch)[] = ["instructions", "rubric", "inputs", "outputs", "tools", "purpose"];

export async function updateAgent(id: string, patch: AgentPatch, note?: string) {
  mutate((s) => {
    const a = s.agents.find((x) => x.id === id);
    if (!a) return;
    const changesTraining = TRAINING_FIELDS.some((k) => k in patch && JSON.stringify(patch[k]) !== JSON.stringify(a[k]));
    Object.assign(a, patch);
    if (a.group && !s.groups.includes(a.group)) s.groups.push(a.group);
    if (changesTraining) bump(a, note || `Updated ${Object.keys(patch).join(", ")}`);
    audit(s, `Agent updated: ${a.name}`);
  });
  revalidatePath(`/admin/agents/${id}`);
  revalidatePath("/admin/agents");
}

export async function addKnowledge(id: string, item: { title: string; kind: KnowledgeKind; content: string }) {
  if (!item.title.trim() || !item.content.trim()) throw new Error("Knowledge needs a title and some text.");
  mutate((s) => {
    const a = s.agents.find((x) => x.id === id);
    if (!a) return;
    a.knowledge.push({ id: uid("k"), title: item.title.trim(), kind: item.kind, content: item.content.trim(), addedBy: ME, addedAt: nowIso() });
    bump(a, `Knowledge added: ${item.title.trim()}`);
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function removeKnowledge(id: string, itemId: string) {
  mutate((s) => {
    const a = s.agents.find((x) => x.id === id);
    if (!a) return;
    const k = a.knowledge.find((x) => x.id === itemId);
    a.knowledge = a.knowledge.filter((x) => x.id !== itemId);
    if (k) bump(a, `Knowledge removed: ${k.title}`);
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function addExample(id: string, ex: Pick<Example, "title" | "quality" | "content" | "note">) {
  if (!ex.title.trim() || !ex.content.trim()) throw new Error("An example needs a title and the example text.");
  mutate((s) => {
    const a = s.agents.find((x) => x.id === id);
    if (!a) return;
    a.examples.push({ id: uid("ex"), ...ex, title: ex.title.trim(), content: ex.content.trim(), addedBy: ME, addedAt: nowIso() });
    bump(a, `${ex.quality === "good" ? "Good" : "Poor"} example added: ${ex.title.trim()}`);
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function removeExample(id: string, exampleId: string) {
  mutate((s) => {
    const a = s.agents.find((x) => x.id === id);
    if (!a) return;
    const e = a.examples.find((x) => x.id === exampleId);
    a.examples = a.examples.filter((x) => x.id !== exampleId);
    if (e) bump(a, `Example removed: ${e.title}`);
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function addFeedback(id: string, text: string) {
  if (!text.trim()) return;
  mutate((s) => {
    s.agents.find((x) => x.id === id)?.feedback.unshift({ id: uid("fb"), by: ME, at: nowIso(), text: text.trim(), applied: false });
  });
  revalidatePath(`/admin/agents/${id}`);
}

/** Folds a piece of expert feedback into the instructions as a standing rule. */
export async function applyFeedback(id: string, feedbackId: string) {
  mutate((s) => {
    const a = s.agents.find((x) => x.id === id);
    const f = a?.feedback.find((x) => x.id === feedbackId);
    if (!a || !f || f.applied) return;
    a.instructions = `${a.instructions.trim()}\n\nFrom expert feedback: ${f.text}`;
    f.applied = true;
    bump(a, `Feedback applied: ${f.text.slice(0, 60)}`);
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function testAgent(id: string, brief: string) {
  const s = getState();
  const a = agentById(s, id);
  if (!a) throw new Error("Agent not found");
  if (!brief.trim()) throw new Error("Write a short test brief first.");
  const result = await runAgentTest(a, s.models, brief.trim());
  mutate((st) => {
    const ag = st.agents.find((x) => x.id === id);
    if (!ag) return;
    ag.tests.unshift({ id: uid("t"), at: nowIso(), by: ME, brief: brief.trim(), ...result });
    ag.tests = ag.tests.slice(0, 20);
    if (ag.status === "Draft") ag.status = "Testing";
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function scoreTest(id: string, testId: string, score: number) {
  mutate((s) => {
    const t = s.agents.find((x) => x.id === id)?.tests.find((x) => x.id === testId);
    if (t) t.score = score;
  });
  revalidatePath(`/admin/agents/${id}`);
}

export async function setAgentModel(id: string, model: string, effort: Effort) {
  await updateAgent(id, { model, effort });
}

// ---------- demo ----------

export async function resetDemo() {
  resetState();
  revalidatePath("/", "layout");
  redirect("/admin");
}
