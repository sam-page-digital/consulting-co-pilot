"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Bot, Plus, Repeat, Trash2, X } from "lucide-react";
import { editLifecycle, type Container, type LifecycleOp } from "@/lib/actions";
import type { Activity, ActivityPhase, OutputDef, Stage, Step } from "@/lib/types";
import { PHASE_NAME } from "@/lib/util";
import { BlurField, SaveState, useAction } from "./fields";

export type AgentLite = { id: string; name: string; group: string; kind: string; status: string };
type Ctx = { container: Container; agents: AgentLite[]; people: { id: string; name: string }[]; allOutputs: { id: string; name: string; step: string }[]; library: string[] };

function useOp(container: Container) {
  const a = useAction();
  return { ...a, op: (o: LifecycleOp) => a.run(() => editLifecycle(container, o)) };
}

/** Adds an agent from the bench, grouped by capability. */
function AgentPicker({ agents, exclude, onPick, label }: { agents: AgentLite[]; exclude: string[]; onPick: (id: string) => void; label: string }) {
  const groups = [...new Set(agents.map((a) => a.group))];
  const left = agents.filter((a) => !exclude.includes(a.id));
  if (!left.length) return null;
  return (
    <select className="field w-auto border-dashed py-0.5 text-xs" aria-label={label} value="" onChange={(e) => e.target.value && onPick(e.target.value)}>
      <option value="">+ {label}</option>
      {groups.map((g) => {
        const xs = left.filter((a) => a.group === g);
        return xs.length ? <optgroup key={g} label={g}>{xs.map((a) => <option key={a.id} value={a.id}>{a.name}{a.status === "Draft" ? " (draft)" : ""}</option>)}</optgroup> : null;
      })}
    </select>
  );
}

function AgentChip({ agent, onRemove, strong }: { agent?: AgentLite; onRemove?: () => void; strong?: boolean }) {
  if (!agent) return null;
  return (
    <span className={`chip ${strong ? "bg-accent-soft" : ""}`}>
      <Bot size={12} aria-hidden className="text-ink-2" />
      <Link href={`/admin/agents/${agent.id}`} className="link">{agent.name}</Link>
      {onRemove && <button type="button" onClick={onRemove} aria-label={`Remove ${agent.name}`} className="-mr-1 p-0.5 text-ink-2 hover:text-ink"><X size={12} aria-hidden /></button>}
    </span>
  );
}

function ActivityCard({ a, step, ctx }: { a: Activity; step: Step; ctx: Ctx }) {
  const { op, pending, saved, error } = useOp(ctx.container);
  const up = (patch: Partial<Activity>) => op({ op: "updateActivity", activityId: a.id, patch });
  const byId = (id: string) => ctx.agents.find((x) => x.id === id);
  return (
    <li className="card space-y-3 p-4">
      <div className="flex items-start gap-2">
        <select className="field w-auto py-1 text-xs" aria-label="Phase" value={a.phase} onChange={(e) => up({ phase: e.target.value as ActivityPhase })}>
          {(Object.keys(PHASE_NAME) as ActivityPhase[]).map((p) => <option key={p} value={p}>{PHASE_NAME[p]}</option>)}
        </select>
        <div className="flex-1"><BlurField bare label="Activity name" value={a.name} className="font-medium" onSave={(v) => editLifecycle(ctx.container, { op: "updateActivity", activityId: a.id, patch: { name: v } })} /></div>
        <SaveState pending={pending} saved={saved} error={error} />
        <button className="btn-quiet btn-sm" aria-label={`Remove ${a.name}`} onClick={() => op({ op: "removeActivity", activityId: a.id })}><Trash2 size={14} aria-hidden /></button>
      </div>
      <BlurField bare multiline rows={1} label="What happens" placeholder="What happens, and who leads it" value={a.description} className="text-sm text-ink-2" onSave={(v) => editLifecycle(ctx.container, { op: "updateActivity", activityId: a.id, patch: { description: v } })} />
      <div>
        <p className="eyebrow mb-1.5">Agents</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {a.agentIds.map((id) => <AgentChip key={id} agent={byId(id)} onRemove={() => up({ agentIds: a.agentIds.filter((x) => x !== id) })} />)}
          <AgentPicker agents={ctx.agents} exclude={a.agentIds} label="Attach agent" onPick={(id) => up({ agentIds: [...a.agentIds, id] })} />
        </div>
      </div>
      {step.outputs.length > 0 && (
        <div>
          <p className="eyebrow mb-1.5">Produces</p>
          <div className="flex flex-wrap gap-1.5">
            {step.outputs.map((o) => {
              const on = a.outputIds.includes(o.id);
              return (
                <button key={o.id} type="button" aria-pressed={on} onClick={() => up({ outputIds: on ? a.outputIds.filter((x) => x !== o.id) : [...a.outputIds, o.id] })} className={`px-2 py-0.5 text-xs ${on ? "bg-ink text-white" : "border border-line-2 text-ink-2 hover:border-ink"}`}>
                  {o.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </li>
  );
}

function OutputCard({ o, ctx }: { o: OutputDef; ctx: Ctx }) {
  const { op, pending, saved, error } = useOp(ctx.container);
  const up = (patch: Partial<OutputDef>) => op({ op: "updateOutput", outputId: o.id, patch });
  const byId = (id: string) => ctx.agents.find((x) => x.id === id);
  const others = ctx.allOutputs.filter((x) => x.id !== o.id && !o.inputOutputIds.includes(x.id));
  return (
    <li className="card space-y-3 p-4">
      <div className="flex items-start gap-2">
        <div className="flex-1"><BlurField bare label="Output name" value={o.name} className="font-medium" onSave={(v) => editLifecycle(ctx.container, { op: "updateOutput", outputId: o.id, patch: { name: v } })} /></div>
        <SaveState pending={pending} saved={saved} error={error} />
        <button className="btn-quiet btn-sm" aria-label={`Remove ${o.name}`} onClick={() => op({ op: "removeOutput", outputId: o.id })}><Trash2 size={14} aria-hidden /></button>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={o.clientFacing} onChange={(e) => up({ clientFacing: e.target.checked })} />
        {o.clientFacing ? <span><span className="bg-accent px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-white">Client</span> Published in the client view once approved</span> : <span className="text-ink-2">Internal only</span>}
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <p className="eyebrow mb-1.5">Drafted by</p>
          {o.producerAgentId ? <AgentChip strong agent={byId(o.producerAgentId)} onRemove={() => up({ producerAgentId: null })} /> : (
            <span className="flex flex-wrap items-center gap-1.5"><span className="text-xs text-ink-2">People only</span><AgentPicker agents={ctx.agents} exclude={[]} label="Set drafting agent" onPick={(id) => up({ producerAgentId: id })} /></span>
          )}
        </div>
        <div>
          <p className="eyebrow mb-1.5">Signed off by</p>
          <select className="field w-auto py-1 text-xs" aria-label="Reviewer" value={o.reviewerId ?? ""} onChange={(e) => up({ reviewerId: e.target.value || null })}>
            <option value="">No reviewer yet</option>
            {ctx.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <p className="eyebrow mb-1.5">Supporting agents</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {o.supportingAgentIds.map((id) => <AgentChip key={id} agent={byId(id)} onRemove={() => up({ supportingAgentIds: o.supportingAgentIds.filter((x) => x !== id) })} />)}
          <AgentPicker agents={ctx.agents} exclude={[...o.supportingAgentIds, o.producerAgentId ?? ""]} label="Add supporting agent" onPick={(id) => up({ supportingAgentIds: [...o.supportingAgentIds, id] })} />
        </div>
      </div>
      <div>
        <p className="eyebrow mb-1.5">Built from</p>
        <div className="flex flex-wrap items-center gap-1.5">
          {o.inputOutputIds.map((id) => {
            const x = ctx.allOutputs.find((y) => y.id === id);
            return x ? <span key={id} className="chip">{x.name}<button type="button" aria-label={`Remove ${x.name}`} onClick={() => up({ inputOutputIds: o.inputOutputIds.filter((y) => y !== id) })} className="-mr-1 p-0.5 text-ink-2 hover:text-ink"><X size={12} aria-hidden /></button></span> : null;
          })}
          {others.length > 0 && (
            <select className="field w-auto border-dashed py-0.5 text-xs" aria-label="Add an input output" value="" onChange={(e) => e.target.value && up({ inputOutputIds: [...o.inputOutputIds, e.target.value] })}>
              <option value="">+ Built from…</option>
              {others.map((x) => <option key={x.id} value={x.id}>{x.step}: {x.name}</option>)}
            </select>
          )}
        </div>
      </div>
    </li>
  );
}

function AddInline({ placeholder, onAdd, button, extra }: { placeholder: string; onAdd: (name: string, extra?: string) => void; button: string; extra?: { label: string; options: { value: string; label: string }[] } }) {
  const [v, setV] = useState("");
  const [x, setX] = useState(extra?.options[0]?.value ?? "");
  return (
    <form className="flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) { onAdd(v.trim(), x); setV(""); } }}>
      {extra && (
        <select className="field w-auto py-1.5 text-sm" aria-label={extra.label} value={x} onChange={(e) => setX(e.target.value)}>
          {extra.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
      <input className="field min-w-0 flex-1 py-1.5" placeholder={placeholder} aria-label={placeholder} value={v} onChange={(e) => setV(e.target.value)} />
      <button className="btn-ghost btn-sm"><Plus size={14} aria-hidden /> {button}</button>
    </form>
  );
}

function StepBlock({ step, index, ctx }: { step: Step; index: number; ctx: Ctx }) {
  const { op, pending, saved, error } = useOp(ctx.container);
  const [confirm, setConfirm] = useState(false);
  return (
    <section className="border-t-2 border-ink pt-4" aria-label={`Step ${step.name}`}>
      <div className="mb-3 flex flex-wrap items-start gap-3">
        <span className="mt-1.5 text-xs font-semibold tabular-nums text-ink-3">{index + 1}</span>
        <div className="min-w-[200px] flex-1">
          <BlurField bare label="Step name" value={step.name} className="text-xl font-bold" onSave={(v) => editLifecycle(ctx.container, { op: "updateStep", stepId: step.id, name: v })} />
          <BlurField bare multiline rows={1} label="Step description" placeholder="What happens in this step" value={step.description} className="text-sm text-ink-2" onSave={(v) => editLifecycle(ctx.container, { op: "updateStep", stepId: step.id, description: v })} />
        </div>
        <SaveState pending={pending} saved={saved} error={error} />
        {confirm ? (
          <span className="flex items-center gap-2 text-sm">Remove this step and everything in it?
            <button className="btn-dark btn-sm" onClick={() => op({ op: "removeStep", stepId: step.id })}>Remove</button>
            <button className="btn-quiet btn-sm" onClick={() => setConfirm(false)}>Cancel</button>
          </span>
        ) : <button className="btn-quiet btn-sm text-ink-2" onClick={() => setConfirm(true)}><Trash2 size={14} aria-hidden /> Remove step</button>}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h4 className="eyebrow mb-2">Activities · {step.activities.length}</h4>
          <ul className="mb-3 space-y-2">{step.activities.map((a) => <ActivityCard key={a.id} a={a} step={step} ctx={ctx} />)}</ul>
          <AddInline placeholder="New activity" button="Add activity" extra={{ label: "Phase", options: (Object.keys(PHASE_NAME) as ActivityPhase[]).map((p) => ({ value: p, label: PHASE_NAME[p] })) }} onAdd={(name, phase) => op({ op: "addActivity", stepId: step.id, name, phase: (phase as ActivityPhase) || "prep" })} />
        </div>
        <div>
          <h4 className="eyebrow mb-2">Outputs · {step.outputs.length}</h4>
          <ul className="mb-3 space-y-2">{step.outputs.map((o) => <OutputCard key={o.id} o={o} ctx={ctx} />)}</ul>
          <AddInline placeholder="New output" button="Add output" onAdd={(name) => op({ op: "addOutput", stepId: step.id, name })} />
        </div>
      </div>
    </section>
  );
}

export function LifecycleEditor({ container, stages, agents, people, library }: { container: Container; stages: Stage[]; agents: AgentLite[]; people: { id: string; name: string }[]; library: string[] }) {
  const [sel, setSel] = useState(stages[0]?.id ?? "");
  const [confirm, setConfirm] = useState(false);
  const { op, pending, saved, error } = useOp(container);
  const stage = stages.find((x) => x.id === sel) ?? stages[0];
  const allOutputs = stages.flatMap((st) => st.steps.flatMap((sp) => sp.outputs.map((o) => ({ id: o.id, name: o.name, step: `${st.name} · ${sp.name}` }))));
  const ctx: Ctx = { container, agents, people, allOutputs, library };
  const orchestrators = agents.filter((a) => a.kind === "orchestrator");
  const missing = library.filter((n) => !stages.some((s) => s.name.toLowerCase() === n.toLowerCase()));
  const idx = stage ? stages.indexOf(stage) : -1;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-line pb-3" role="tablist" aria-label="Stages">
        {stages.map((st) => (
          <button key={st.id} role="tab" aria-selected={st.id === stage?.id} onClick={() => { setSel(st.id); setConfirm(false); }} className={`px-3 py-1.5 text-sm font-medium ${st.id === stage?.id ? "bg-ink text-white" : "border border-line-2 hover:border-ink"}`}>
            {st.name}{st.cycles ? <Repeat size={12} className="ml-1.5 inline" aria-label="cycles" /> : null}
            <span className="ml-2 text-xs opacity-60">{st.steps.length} steps</span>
          </button>
        ))}
        <span className="ml-auto flex flex-wrap items-center gap-2">
          {missing.map((n) => <button key={n} className="btn-ghost btn-sm" onClick={() => op({ op: "addStage", name: n })}><Plus size={14} aria-hidden /> {n}</button>)}
          <AddInline placeholder="Custom stage" button="Add stage" onAdd={(name) => op({ op: "addStage", name })} />
          <SaveState pending={pending} saved={saved} error={error} />
        </span>
      </div>

      {!stage ? (
        <p className="border border-dashed border-line-2 p-6 text-sm text-ink-2">No stages yet. Add Define, Deliver or Sustain above: each comes with its three steps, ready for activities, outputs and agents.</p>
      ) : (
        <div key={stage.id}>
          <div className="mb-8 grid gap-4 bg-warm p-4 md:grid-cols-[minmax(0,1fr)_auto]">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
              <BlurField label="Stage name" value={stage.name} onSave={(v) => editLifecycle(container, { op: "updateStage", stageId: stage.id, name: v })} />
              <div>
                <label className="label">Orchestrator</label>
                <select className="field" aria-label="Orchestrator" value={stage.orchestratorId ?? ""} onChange={(e) => op({ op: "updateStage", stageId: stage.id, orchestratorId: e.target.value || null })}>
                  <option value="">None: people run this stage</option>
                  {orchestrators.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
                <p className="hint mt-1">Plans each step and brings in the specialists. Add orchestrators on the Agents page.</p>
              </div>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={stage.cycles} onChange={(e) => op({ op: "updateStage", stageId: stage.id, cycles: e.target.checked })} /> Repeats in cycles</label>
              <button className="btn-quiet btn-sm" disabled={idx <= 0} aria-label="Move stage left" onClick={() => op({ op: "moveStage", stageId: stage.id, dir: -1 })}><ArrowLeft size={14} aria-hidden /></button>
              <button className="btn-quiet btn-sm" disabled={idx >= stages.length - 1} aria-label="Move stage right" onClick={() => op({ op: "moveStage", stageId: stage.id, dir: 1 })}><ArrowRight size={14} aria-hidden /></button>
              {confirm ? (
                <>
                  <button className="btn-dark btn-sm" onClick={() => { op({ op: "removeStage", stageId: stage.id }); setSel(""); setConfirm(false); }}>Remove {stage.name}</button>
                  <button className="btn-quiet btn-sm" onClick={() => setConfirm(false)}>Cancel</button>
                </>
              ) : <button className="btn-quiet btn-sm text-ink-2" onClick={() => setConfirm(true)}><Trash2 size={14} aria-hidden /> Remove stage</button>}
            </div>
          </div>

          <div className="space-y-10">
            {stage.steps.map((sp, i) => <StepBlock key={sp.id} step={sp} index={i} ctx={ctx} />)}
          </div>
          <div className="mt-8 max-w-md"><AddInline placeholder="New step" button="Add step" onAdd={(name) => op({ op: "addStep", stageId: stage.id, name })} /></div>
        </div>
      )}
    </div>
  );
}
