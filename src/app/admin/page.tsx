import Link from "next/link";
import { getState } from "@/lib/store";
import { PageHeader, Stat } from "@/components/ui";
import { fmtDateTime } from "@/lib/util";
import { ResetButton } from "@/components/reset-button";

export default function AdminHome() {
  const s = getState();
  const attached = new Set<string>();
  for (const c of [...s.templates.map((t) => t.stages), ...s.projects.map((p) => p.stages)])
    for (const st of c) {
      if (st.orchestratorId) attached.add(st.orchestratorId);
      for (const sp of st.steps) {
        sp.activities.forEach((a) => a.agentIds.forEach((x) => attached.add(x)));
        sp.outputs.forEach((o) => { if (o.producerAgentId) attached.add(o.producerAgentId); o.supportingAgentIds.forEach((x) => attached.add(x)); });
      }
    }
  const trained = s.agents.filter((a) => a.knowledge.length || a.examples.length).length;
  const steps = [
    { done: s.clients.length > 0, label: "Set up a client", href: "/admin/clients/new", hint: "Name, sector, owner and stakeholders." },
    { done: s.projects.length > 0, label: "Set up a project from a template", href: "/admin/clients", hint: "The template copies in stages, steps, activities, outputs and default specialists." },
    { done: s.agents.length > 0, label: "Add agents to the bench", href: "/admin/agents/new", hint: "Each declares its inputs, outputs, tools and reviewer." },
    { done: trained > 0, label: "Train the agents", href: "/admin/agents", hint: "Instructions, firm knowledge, good and poor examples, a rubric and expert feedback." },
    { done: attached.size > 0, label: "Attach agents to activities and outputs", href: "/admin/projects", hint: "Per project, or once on the template." },
  ];
  return (
    <>
      <PageHeader eyebrow="Admin" title="Set up clients, projects and the bench" actions={<ResetButton />}>
        Everything the co-pilot runs on is set up here, without a developer: clients, projects and their lifecycle, and the specialist agents that do the work.
      </PageHeader>
      <div className="mb-10 grid gap-px bg-line sm:grid-cols-4">
        <Stat label="Clients" value={s.clients.length} />
        <Stat label="Projects" value={s.projects.length} />
        <Stat label="Agents on the bench" value={s.agents.length} hint={`${s.agents.filter((a) => a.status === "Active").length} active`} />
        <Stat label="Agents in use" value={attached.size} hint={`${trained} with training material`} />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <h2 className="h3 mb-4">Set-up path</h2>
          <ol className="divide-y divide-line border-y border-line">
            {steps.map((x, i) => (
              <li key={x.label} className="flex items-start gap-4 py-3">
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${x.done ? "bg-ink text-white" : "border border-line-strong"}`}>{x.done ? "✓" : i + 1}</span>
                <span className="flex-1"><Link href={x.href} className="font-medium link">{x.label}</Link><span className="block text-sm text-ink-2">{x.hint}</span></span>
              </li>
            ))}
          </ol>
        </section>
        <section>
          <h2 className="h3 mb-4">Recent changes</h2>
          <ul className="space-y-2 text-sm">
            {s.audit.slice(0, 8).map((a, i) => (
              <li key={i}><span className="text-ink-2">{fmtDateTime(a.at)}</span> · {a.what}</li>
            ))}
          </ul>
          <Link href="/admin/changes" className="mt-3 inline-block text-sm link">All changes</Link>
        </section>
      </div>
    </>
  );
}
