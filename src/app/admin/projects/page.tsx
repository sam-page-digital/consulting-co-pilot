import Link from "next/link";
import { clientById, getState } from "@/lib/store";
import { lifecycleStats } from "@/lib/lite";
import { Empty, PageHeader } from "@/components/ui";
import { ENGAGEMENT_NAME } from "@/lib/util";

export default function Projects() {
  const s = getState();
  return (
    <>
      <PageHeader eyebrow="Admin" title="Projects" actions={<Link href="/admin/clients" className="btn-ghost">Set up a project from a client</Link>}>
        Each project has its own copy of the lifecycle, so you can tailor stages, activities and agents without changing the template.
      </PageHeader>
      {s.projects.length === 0 ? <Empty>No projects yet. Open a client to set one up.</Empty> : (
        <table className="table-clean">
          <thead><tr><th>Project</th><th>Client</th><th>Type</th><th>Stages</th><th className="text-right">Outputs</th><th className="text-right">Agents</th><th>Status</th></tr></thead>
          <tbody>
            {s.projects.map((p) => {
              const st = lifecycleStats(p.stages);
              return (
                <tr key={p.id}>
                  <td><Link href={`/admin/projects/${p.id}`} className="font-medium link">{p.name}</Link></td>
                  <td>{clientById(s, p.clientId)?.name}</td>
                  <td>{ENGAGEMENT_NAME[p.engagementType]}</td>
                  <td>{p.stages.map((x) => x.name).join(", ") || "–"}</td>
                  <td className="text-right tabular-nums">{st.outputs}</td>
                  <td className="text-right tabular-nums">{st.agents}</td>
                  <td className="capitalize">{p.status.replace("-", " ")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
