import Link from "next/link";
import { getState, personById } from "@/lib/store";
import { Empty, PageHeader } from "@/components/ui";
import { fmtDate } from "@/lib/util";

export default function Clients() {
  const s = getState();
  return (
    <>
      <PageHeader eyebrow="Admin" title="Clients" actions={<Link href="/admin/clients/new" className="btn-accent">Set up a client</Link>}>
        A client holds its own knowledge hub, stakeholders and projects. Nothing crosses between clients.
      </PageHeader>
      {s.clients.length === 0 ? <Empty>No clients yet. Set one up to start a project.</Empty> : (
        <table className="table-clean">
          <thead><tr><th>Client</th><th>Sector</th><th>Owner</th><th className="text-right">Projects</th><th className="text-right">Stakeholders</th><th>Set up</th></tr></thead>
          <tbody>
            {s.clients.map((c) => (
              <tr key={c.id}>
                <td><Link href={`/admin/clients/${c.id}`} className="font-medium link">{c.name}</Link></td>
                <td>{c.sector || "–"}</td>
                <td>{personById(s, c.ownerId)?.name ?? "–"}</td>
                <td className="text-right tabular-nums">{s.projects.filter((p) => p.clientId === c.id).length}</td>
                <td className="text-right tabular-nums">{c.stakeholders.length}</td>
                <td className="text-ink-2">{fmtDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
