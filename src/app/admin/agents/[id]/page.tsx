import Link from "next/link";
import { notFound } from "next/navigation";
import { agentById, agentUsage, getState } from "@/lib/store";
import { systemPrompt } from "@/lib/ai";
import { AgentStatusBadge } from "@/components/ui";
import { AgentHeaderFields, AgentSettings, AgentWorkspace } from "@/components/agent-workspace";

export default async function AgentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getState();
  const a = agentById(s, decodeURIComponent(id));
  if (!a) notFound();
  const scored = a.tests.filter((t) => t.score);
  const avg = scored.length ? scored.reduce((n, t) => n + (t.score ?? 0), 0) / scored.length : 0;
  return (
    <>
      <Link href="/admin/agents" className="mb-4 inline-block text-sm text-ink-2 hover:text-ink">← Agents</Link>
      <div className="mb-2 flex flex-wrap items-center gap-3 text-sm">
        <span className="eyebrow">{a.group} · {a.kind}</span>
        <AgentStatusBadge status={a.status} />
        <span className="text-ink-2">v{a.version}</span>
        <span className="font-mono text-xs text-ink-3">{a.id}</span>
      </div>
      <header className="mb-8 max-w-3xl"><AgentHeaderFields agent={a} /></header>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
        <AgentWorkspace agent={a} people={s.people} tools={s.tools} prompt={systemPrompt(a)} usage={agentUsage(s, a.id)} live={!!process.env.ANTHROPIC_API_KEY} />
        <aside className="space-y-6 self-start">
          <section className="bg-warm p-5">
            <h2 className="h3 mb-4">Settings</h2>
            <AgentSettings agent={a} people={s.people} models={s.models} groups={s.groups} />
          </section>
          <section className="border border-line p-5 text-sm">
            <h2 className="h3 mb-3">Training so far</h2>
            <dl className="grid grid-cols-2 gap-y-2">
              <dt className="text-ink-2">Knowledge</dt><dd className="tabular-nums">{a.knowledge.length}</dd>
              <dt className="text-ink-2">Examples</dt><dd className="tabular-nums">{a.examples.filter((e) => e.quality === "good").length} good, {a.examples.filter((e) => e.quality === "poor").length} poor</dd>
              <dt className="text-ink-2">Rubric</dt><dd className="tabular-nums">{a.rubric.length} criteria</dd>
              <dt className="text-ink-2">Feedback</dt><dd className="tabular-nums">{a.feedback.filter((f) => f.applied).length} of {a.feedback.length} applied</dd>
              <dt className="text-ink-2">Test score</dt><dd className="tabular-nums">{avg ? `${avg.toFixed(1)} from ${scored.length}` : "Not scored yet"}</dd>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
