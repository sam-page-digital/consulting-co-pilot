"use client";

import Link from "next/link";
import { useState } from "react";
import { Loader2, Plus, Trash2, Upload } from "lucide-react";
import { addExample, addFeedback, addKnowledge, applyFeedback, removeExample, removeKnowledge, scoreTest, testAgent, updateAgent } from "@/lib/actions";
import type { Agent, AgentStatus, Effort, KnowledgeKind, ModelInfo, Person } from "@/lib/types";
import { fmtDate, fmtDateTime, usd } from "@/lib/util";
import { BlurField, SaveSelect, SaveState, useAction } from "./fields";

const TABS = ["Contract", "Training", "Test", "Used in", "History"] as const;
type Tab = (typeof TABS)[number];
const KINDS: { value: KnowledgeKind; label: string }[] = [
  { value: "principle", label: "Principle" },
  { value: "method", label: "Method" },
  { value: "playbook", label: "Playbook" },
  { value: "reference", label: "Reference" },
  { value: "example", label: "Past output" },
];

/** Edits a list of short strings and saves it as one change. */
function ListEditor({ agentId, field, items, label, help, placeholder }: { agentId: string; field: "inputs" | "outputs" | "rubric"; items: string[]; label: string; help: string; placeholder: string }) {
  const [list, setList] = useState(items);
  const [v, setV] = useState("");
  const { pending, saved, error, run } = useAction();
  const dirty = JSON.stringify(list) !== JSON.stringify(items);
  return (
    <section>
      <h3 className="h3 mb-1">{label}</h3>
      <p className="mb-3 text-sm text-ink-2">{help}</p>
      <ol className="mb-2 space-y-1.5">
        {list.map((x, i) => (
          <li key={i} className="flex items-center gap-2">
            {field === "rubric" && <span className="w-5 text-sm text-ink-2">{i + 1}</span>}
            <input className="field py-1.5" aria-label={`${label} ${i + 1}`} value={x} onChange={(e) => setList(list.map((y, j) => (j === i ? e.target.value : y)))} />
            <button className="btn-quiet btn-sm" aria-label={`Remove ${x}`} onClick={() => setList(list.filter((_, j) => j !== i))}><Trash2 size={14} aria-hidden /></button>
          </li>
        ))}
      </ol>
      <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) { setList([...list, v.trim()]); setV(""); } }}>
        <input className="field py-1.5" placeholder={placeholder} aria-label={`New ${label.toLowerCase()}`} value={v} onChange={(e) => setV(e.target.value)} />
        <button className="btn-ghost btn-sm"><Plus size={14} aria-hidden /> Add</button>
      </form>
      <div className="mt-3 flex items-center gap-3">
        <button className="btn-dark btn-sm" disabled={!dirty || pending} onClick={() => run(() => updateAgent(agentId, { [field]: list.filter(Boolean) }, `${label} changed`))}>Save {label.toLowerCase()}</button>
        {dirty && <button className="btn-quiet btn-sm" onClick={() => setList(items)}>Undo</button>}
        <SaveState pending={pending} saved={saved} error={error} />
      </div>
    </section>
  );
}

function ToolsEditor({ agent, tools }: { agent: Agent; tools: string[] }) {
  const { pending, saved, error, run } = useAction();
  const toggle = (t: string) => run(() => updateAgent(agent.id, { tools: agent.tools.includes(t) ? agent.tools.filter((x) => x !== t) : [...agent.tools, t] }, `Tools: ${agent.tools.includes(t) ? "removed" : "added"} ${t}`));
  return (
    <section>
      <h3 className="h3 mb-1">Tools <SaveState pending={pending} saved={saved} error={error} /></h3>
      <p className="mb-3 text-sm text-ink-2">Connect, never replicate: tools read live data when the agent needs it. Connections themselves are set up in build step 2.</p>
      <div className="grid gap-1.5 sm:grid-cols-2">
        {tools.map((t) => <label key={t} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={agent.tools.includes(t)} disabled={pending} onChange={() => toggle(t)} /> {t}</label>)}
      </div>
    </section>
  );
}

function Contract({ agent, tools }: { agent: Agent; tools: string[] }) {
  return (
    <div className="space-y-10">
      <p className="max-w-3xl text-sm text-ink-2">The contract is what the orchestrator reads to decide when to bring this agent in: what it needs, what it gives back, what it can reach and who checks its work.</p>
      <div className="grid gap-10 lg:grid-cols-2">
        <ListEditor agentId={agent.id} field="inputs" items={agent.inputs} label="Inputs" help="What it needs before it can start." placeholder="For example: Stakeholder map" />
        <ListEditor agentId={agent.id} field="outputs" items={agent.outputs} label="Outputs" help="What it produces." placeholder="For example: Interview guides" />
      </div>
      <ToolsEditor agent={agent} tools={tools} />
    </div>
  );
}

function Instructions({ agent }: { agent: Agent }) {
  const [v, setV] = useState(agent.instructions);
  const [note, setNote] = useState("");
  const { pending, saved, error, run } = useAction();
  const dirty = v !== agent.instructions;
  return (
    <section>
      <h3 className="h3 mb-1">Instructions</h3>
      <p className="mb-3 text-sm text-ink-2">Brief it as you would a new senior hire: what good looks like, what to avoid, how to write. Saving creates a new version.</p>
      <textarea className="field min-h-[220px] font-[inherit] leading-relaxed" aria-label="Instructions" value={v} onChange={(e) => setV(e.target.value)} />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input className="field max-w-sm py-1.5" placeholder="What changed (optional)" aria-label="Change note" value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn-dark btn-sm" disabled={!dirty || pending} onClick={() => run(async () => { await updateAgent(agent.id, { instructions: v }, note || "Instructions edited"); setNote(""); })}>Save as v{agent.version + 1}</button>
        {dirty && <button className="btn-quiet btn-sm" onClick={() => setV(agent.instructions)}>Undo</button>}
        <SaveState pending={pending} saved={saved} error={error} />
      </div>
    </section>
  );
}

function FileLoader({ onText }: { onText: (name: string, text: string) => void }) {
  return (
    <label className="btn-quiet btn-sm cursor-pointer border border-line-2">
      <Upload size={14} aria-hidden /> Load a .txt or .md file
      <input type="file" accept=".txt,.md,text/plain,text/markdown" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) onText(f.name.replace(/\.(txt|md)$/i, ""), await f.text()); e.target.value = ""; }} />
    </label>
  );
}

function Knowledge({ agent }: { agent: Agent }) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<KnowledgeKind>("principle");
  const [content, setContent] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const { pending, saved, error, run } = useAction();
  return (
    <section>
      <h3 className="h3 mb-1">Firm knowledge</h3>
      <p className="mb-3 text-sm text-ink-2">Principles, methods, playbooks and past outputs this agent reads every time it runs. Client and project knowledge is added at run time and never crosses clients. Only add approved firm thinking.</p>
      {agent.knowledge.length > 0 ? (
        <ul className="mb-4 divide-y divide-line border-y border-line">
          {agent.knowledge.map((k) => (
            <li key={k.id} className="py-2.5">
              <div className="flex items-center gap-3">
                <button className="flex-1 text-left text-sm" aria-expanded={open === k.id} onClick={() => setOpen(open === k.id ? null : k.id)}>
                  <span className="font-medium">{k.title}</span> <span className="chip ml-1">{KINDS.find((x) => x.value === k.kind)?.label}</span>
                  <span className="ml-2 text-xs text-ink-2">{k.content.split(/\s+/).length} words · added {fmtDate(k.addedAt)}</span>
                </button>
                <button className="btn-quiet btn-sm" aria-label={`Remove ${k.title}`} disabled={pending} onClick={() => run(() => removeKnowledge(agent.id, k.id))}><Trash2 size={14} aria-hidden /></button>
              </div>
              {open === k.id && <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap bg-warm p-3 font-sans text-sm">{k.content}</pre>}
            </li>
          ))}
        </ul>
      ) : <p className="mb-4 border border-dashed border-line-2 p-3 text-sm text-ink-2">No firm knowledge yet. Firm principles and proprietary thinking are still to be supplied (open question).</p>}
      <div className="space-y-2 bg-warm p-4">
        <p className="text-sm font-medium">Add knowledge</p>
        <div className="flex flex-wrap gap-2">
          <input className="field min-w-0 flex-1 py-1.5" placeholder="Title" aria-label="Knowledge title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <select className="field w-auto py-1.5" aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value as KnowledgeKind)}>{KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}</select>
          <FileLoader onText={(n, t) => { if (!title) setTitle(n); setContent(t); }} />
        </div>
        <textarea className="field min-h-[120px]" placeholder="Paste the text the agent should read" aria-label="Knowledge text" value={content} onChange={(e) => setContent(e.target.value)} />
        <div className="flex items-center gap-3">
          <button className="btn-dark btn-sm" disabled={pending || !title.trim() || !content.trim()} onClick={() => run(async () => { await addKnowledge(agent.id, { title, kind, content }); setTitle(""); setContent(""); })}>Add to v{agent.version + 1}</button>
          <SaveState pending={pending} saved={saved} error={error} />
        </div>
      </div>
    </section>
  );
}

function Examples({ agent }: { agent: Agent }) {
  const [title, setTitle] = useState("");
  const [quality, setQuality] = useState<"good" | "poor">("good");
  const [content, setContent] = useState("");
  const [note, setNote] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const { pending, saved, error, run } = useAction();
  return (
    <section>
      <h3 className="h3 mb-1">Examples</h3>
      <p className="mb-3 text-sm text-ink-2">Model answers to copy, and poor ones to learn from, each with why. Anonymise anything from a past client first.</p>
      {agent.examples.length > 0 ? (
        <ul className="mb-4 divide-y divide-line border-y border-line">
          {agent.examples.map((x) => (
            <li key={x.id} className="py-2.5">
              <div className="flex items-center gap-3">
                <button className="flex-1 text-left text-sm" aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}>
                  <span className={`mr-2 px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide ${x.quality === "good" ? "bg-ok text-white" : "bg-risk text-white"}`}>{x.quality === "good" ? "Good" : "Poor"}</span>
                  <span className="font-medium">{x.title}</span><span className="ml-2 text-xs text-ink-2">{x.note}</span>
                </button>
                <button className="btn-quiet btn-sm" aria-label={`Remove ${x.title}`} disabled={pending} onClick={() => run(() => removeExample(agent.id, x.id))}><Trash2 size={14} aria-hidden /></button>
              </div>
              {open === x.id && <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap bg-warm p-3 font-sans text-sm">{x.content}</pre>}
            </li>
          ))}
        </ul>
      ) : <p className="mb-4 border border-dashed border-line-2 p-3 text-sm text-ink-2">No examples yet. Dandara&apos;s CRM Define is the closest past project to draw from (open question).</p>}
      <div className="space-y-2 bg-warm p-4">
        <p className="text-sm font-medium">Add an example</p>
        <div className="flex flex-wrap gap-2">
          <select className="field w-auto py-1.5" aria-label="Quality" value={quality} onChange={(e) => setQuality(e.target.value as "good" | "poor")}><option value="good">Good example</option><option value="poor">Poor example</option></select>
          <input className="field min-w-0 flex-1 py-1.5" placeholder="Title" aria-label="Example title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <FileLoader onText={(n, t) => { if (!title) setTitle(n); setContent(t); }} />
        </div>
        <textarea className="field min-h-[120px]" placeholder="Paste the example" aria-label="Example text" value={content} onChange={(e) => setContent(e.target.value)} />
        <input className="field py-1.5" placeholder={quality === "good" ? "Why it is good" : "What is wrong with it"} aria-label="Why" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex items-center gap-3">
          <button className="btn-dark btn-sm" disabled={pending || !title.trim() || !content.trim()} onClick={() => run(async () => { await addExample(agent.id, { title, quality, content, note }); setTitle(""); setContent(""); setNote(""); })}>Add to v{agent.version + 1}</button>
          <SaveState pending={pending} saved={saved} error={error} />
        </div>
      </div>
    </section>
  );
}

function Feedback({ agent, people }: { agent: Agent; people: Person[] }) {
  const [v, setV] = useState("");
  const { pending, saved, error, run } = useAction();
  return (
    <section>
      <h3 className="h3 mb-1">Expert feedback</h3>
      <p className="mb-3 text-sm text-ink-2">Notes from reviewers. Apply one to add it to the instructions as a standing rule, which creates a new version.</p>
      <form className="mb-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (v.trim()) run(async () => { await addFeedback(agent.id, v); setV(""); }); }}>
        <input className="field py-1.5" placeholder="For example: Always put the recommendation first" aria-label="Feedback" value={v} onChange={(e) => setV(e.target.value)} />
        <button className="btn-ghost btn-sm" disabled={pending}>Add</button>
        <SaveState pending={pending} saved={saved} error={error} />
      </form>
      <ul className="space-y-2">
        {agent.feedback.map((f) => (
          <li key={f.id} className="flex items-start gap-3 text-sm">
            <span className="flex-1">{f.text}<span className="block text-xs text-ink-2">{people.find((p) => p.id === f.by)?.name} · {fmtDate(f.at)}</span></span>
            {f.applied ? <span className="text-xs text-ok">Applied</span> : <button className="btn-ghost btn-sm" disabled={pending} onClick={() => run(() => applyFeedback(agent.id, f.id))}>Apply to instructions</button>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Training({ agent, people, prompt }: { agent: Agent; people: Person[]; prompt: string }) {
  return (
    <div className="space-y-12">
      <Instructions agent={agent} />
      <Knowledge agent={agent} />
      <Examples agent={agent} />
      <ListEditor agentId={agent.id} field="rubric" items={agent.rubric} label="Rubric" help="What a good output does. Reviewers score each criterion from 1 to 5, and the agent sees the rubric too." placeholder="Add a criterion" />
      <Feedback agent={agent} people={people} />
      <details className="border border-line">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium hover:bg-warm">See the full prompt this agent runs with ({prompt.split(/\s+/).length} words)</summary>
        <pre className="max-h-[480px] overflow-auto whitespace-pre-wrap border-t border-line p-4 font-sans text-sm">{prompt}</pre>
      </details>
    </div>
  );
}

function TestBench({ agent, live }: { agent: Agent; live: boolean }) {
  const [brief, setBrief] = useState("");
  const { pending, error, run } = useAction();
  return (
    <div className="space-y-6">
      <p className="max-w-3xl text-sm text-ink-2">
        Give it a short, fictional brief and see what v{agent.version} produces on {agent.model} at {agent.effort} effort. {live ? "This makes a real model call and costs a little." : "No API key is set, so this shows an offline preview. Add ANTHROPIC_API_KEY to .env.local to run it for real."}
      </p>
      <div>
        <label className="label" htmlFor="brief">Test brief</label>
        <textarea id="brief" className="field min-h-[120px]" placeholder="For example: A regional housebuilder runs sales on spreadsheets and a legacy CRM. Draft interview guides for the sales director, two sales managers and the head of IT." value={brief} onChange={(e) => setBrief(e.target.value)} />
        <div className="mt-2 flex items-center gap-3">
          <button className="btn-accent" disabled={pending || !brief.trim()} onClick={() => run(() => testAgent(agent.id, brief))}>{pending ? <><Loader2 size={16} className="animate-spin" aria-hidden /> Running…</> : "Run test"}</button>
          {error && <span className="text-sm font-medium text-risk" role="alert">{error}</span>}
        </div>
      </div>
      <ul className="space-y-4">
        {agent.tests.map((t) => (
          <li key={t.id} className="card">
            <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-2">
              <span>{fmtDateTime(t.at)}</span><span>{t.live ? `Live · ${t.model}` : "Offline preview"}</span>{t.live && <span>{usd(t.costUsd)}</span>}
              <span className="ml-auto flex items-center gap-1">Score
                {[1, 2, 3, 4, 5].map((n) => <button key={n} aria-pressed={t.score === n} aria-label={`Score ${n}`} onClick={() => run(() => scoreTest(agent.id, t.id, n))} className={`h-6 w-6 text-xs ${t.score === n ? "bg-ink text-white" : "border border-line-2 hover:border-ink"}`}>{n}</button>)}
              </span>
            </div>
            <p className="mb-2 text-sm"><span className="font-medium">Brief:</span> {t.brief}</p>
            <pre className="max-h-96 overflow-auto whitespace-pre-wrap bg-warm p-3 font-sans text-sm">{t.output}</pre>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AgentWorkspace({ agent, people, tools, prompt, usage, live }: { agent: Agent; people: Person[]; tools: string[]; prompt: string; usage: { where: string; href: string; stage: string; step: string; as: string }[]; live: boolean }) {
  const [tab, setTab] = useState<Tab>(agent.knowledge.length || agent.examples.length ? "Training" : "Contract");
  return (
    <div>
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-line" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`relative whitespace-nowrap px-3 py-2 text-sm font-medium ${tab === t ? "text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:bg-ink" : "text-ink-2 hover:text-ink"}`}>
            {t}{t === "Used in" ? ` · ${usage.length}` : t === "Test" ? ` · ${agent.tests.length}` : ""}
          </button>
        ))}
      </div>
      {tab === "Contract" && <Contract agent={agent} tools={tools} />}
      {tab === "Training" && <Training agent={agent} people={people} prompt={prompt} />}
      {tab === "Test" && <TestBench agent={agent} live={live} />}
      {tab === "Used in" && (usage.length ? (
        <table className="table-clean">
          <thead><tr><th>Where</th><th>Stage</th><th>Step</th><th>As</th></tr></thead>
          <tbody>{usage.map((u, i) => <tr key={i}><td><Link href={u.href} className="link">{u.where}</Link></td><td>{u.stage}</td><td>{u.step || "–"}</td><td>{u.as}</td></tr>)}</tbody>
        </table>
      ) : <p className="border border-dashed border-line-2 p-4 text-sm text-ink-2">Not attached to any template or project yet. Attach it from a project&apos;s lifecycle, or a consultant can call it directly.</p>)}
      {tab === "History" && (
        <ol className="divide-y divide-line border-y border-line text-sm">
          {[...agent.versions].reverse().map((v) => (
            <li key={v.version} className="grid gap-1 py-2.5 md:grid-cols-[4rem_1fr_auto]">
              <span className="font-medium">v{v.version}</span><span>{v.note}<span className="block text-ink-2">{people.find((p) => p.id === v.by)?.name ?? v.by}</span></span><span className="text-ink-2">{fmtDateTime(v.at)}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function AgentSettings({ agent, people, models, groups }: { agent: Agent; people: Person[]; models: ModelInfo[]; groups: string[] }) {
  const m = models.find((x) => x.id === agent.model);
  return (
    <div className="space-y-4">
      <SaveSelect label="Status" value={agent.status} options={(["Draft", "Testing", "Active", "Paused", "Retired"] as AgentStatus[]).map((x) => ({ value: x, label: x }))} onSave={(v) => updateAgent(agent.id, { status: v as AgentStatus })} />
      <div>
        <SaveSelect label="Model" value={agent.model} options={models.map((x) => ({ value: x.id, label: `${x.name} ($${x.inPerM}/$${x.outPerM})` }))} onSave={(v) => updateAgent(agent.id, { model: v })} />
        {m && <p className="hint mt-1">{m.note} Prices per million tokens in/out.</p>}
      </div>
      <SaveSelect label="Effort" value={agent.effort} options={(["low", "medium", "high", "xhigh", "max"] as Effort[]).map((x) => ({ value: x, label: x }))} onSave={(v) => updateAgent(agent.id, { effort: v as Effort })} />
      <SaveSelect label="Reviewer" value={agent.reviewerId ?? ""} placeholder="No reviewer" options={people.map((p) => ({ value: p.id, label: p.name }))} onSave={(v) => updateAgent(agent.id, { reviewerId: v || null })} />
      <div className="max-w-[200px]"><BlurField label="Monthly budget (US$)" value={String(agent.monthlyBudget)} onSave={(v) => updateAgent(agent.id, { monthlyBudget: Number(v) || 0 })} /></div>
      <SaveSelect label="Group" value={agent.group} options={groups.map((g) => ({ value: g, label: g }))} onSave={(v) => updateAgent(agent.id, { group: v })} />
      <SaveSelect label="Kind" value={agent.kind} options={[{ value: "specialist", label: "Specialist" }, { value: "orchestrator", label: "Orchestrator" }, { value: "shared", label: "Shared service" }]} onSave={(v) => updateAgent(agent.id, { kind: v as Agent["kind"] })} />
    </div>
  );
}

export function AgentHeaderFields({ agent }: { agent: Agent }) {
  return (
    <div className="space-y-1">
      <BlurField bare label="Agent name" value={agent.name} className="h1 -ml-1.5" onSave={(v) => updateAgent(agent.id, { name: v })} />
      <BlurField bare multiline rows={2} label="Purpose" value={agent.purpose} className="-ml-1.5 text-[16px] text-ink-2" onSave={(v) => updateAgent(agent.id, { purpose: v }, "Purpose changed")} />
    </div>
  );
}

