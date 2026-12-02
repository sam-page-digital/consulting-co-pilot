import Link from "next/link";
import { agentUsage, getState, personById } from "@/lib/store";
import { AgentStatusBadge, PageHeader } from "@/components/ui";

export default function Agents() {
  const s = getState();
  const groups = s.groups.filter((g) => s.agents.some((a) => a.group === g));
  return (
    <>
      <PageHeader eyebrow="Admin" title="Agents" actions={<Link href="/admin/agents/new" className="btn-accent">Add an agent</Link>}>
        The bench. Specialists are not tied to a stage: orchestrators bring them in when a step needs them, and consultants can call any of them directly with /.
      </PageHeader>
      <div className="space-y-10">
        {groups.map((g) => (
          <section key={g}>
            <h2 className="eyebrow mb-2 text-ink">{g}</h2>
            <table className="table-clean">
              <thead><tr><th className="w-[30%]">Agent</th><th>Status</th><th>Model</th><th className="text-right">Knowledge</th><th className="text-right">Examples</th><th className="text-right">Used in</th><th>Reviewer</th></tr></thead>
              <tbody>
                {s.agents.filter((a) => a.group === g).map((a) => (
                  <tr key={a.id}>
                    <td><Link href={`/admin/agents/${a.id}`} className="font-medium link">{a.name}</Link><span className="block text-xs text-ink-2">{a.purpose}</span></td>
                    <td><AgentStatusBadge status={a.status} /><span className="block text-xs text-ink-2">v{a.version}</span></td>
                    <td className="text-xs">{s.models.find((m) => m.id === a.model)?.name ?? a.model}<span className="block text-ink-2">{a.effort} effort</span></td>
                    <td className="text-right tabular-nums">{a.knowledge.length}</td>
                    <td className="text-right tabular-nums">{a.examples.length}</td>
                    <td className="text-right tabular-nums">{agentUsage(s, a.id).length}</td>
                    <td>{personById(s, a.reviewerId)?.name ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ))}
      </div>
    </>
  );
}
