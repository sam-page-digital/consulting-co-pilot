import Link from "next/link";
import { notFound } from "next/navigation";
import { clientById, getState } from "@/lib/store";
import { createProject } from "@/lib/actions";
import { Empty, PageHeader } from "@/components/ui";
import { ClientDetails, Stakeholders } from "@/components/client-editor";
import { NewProjectForm } from "@/components/new-project-form";
import { ENGAGEMENT_NAME } from "@/lib/util";

export default async function ClientPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getState();
  const c = clientById(s, id);
  if (!c) notFound();
  const projects = s.projects.filter((p) => p.clientId === c.id);
  return (
    <>
      <PageHeader eyebrow="Client" title={c.name} back={{ href: "/admin/clients", label: "Clients" }}>{c.sector}</PageHeader>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-10">
          <section>
            <h2 className="h3 mb-4">Projects</h2>
            {projects.length === 0 ? <Empty>No projects yet. Set one up from a template on the right.</Empty> : (
              <table className="table-clean">
                <thead><tr><th>Project</th><th>Type</th><th>Stages</th><th>Status</th></tr></thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id}>
                      <td><Link href={`/admin/projects/${p.id}`} className="font-medium link">{p.name}</Link></td>
                      <td>{ENGAGEMENT_NAME[p.engagementType]}</td>
                      <td>{p.stages.map((x) => x.name).join(", ") || "None yet"}</td>
                      <td className="capitalize">{p.status.replace("-", " ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section>
            <h2 className="h3 mb-1">Stakeholders</h2>
            <p className="mb-4 text-sm text-ink-2">Seeds the stakeholder map. Agents read it from the client hub.</p>
            <Stakeholders client={c} />
          </section>
          <section>
            <h2 className="h3 mb-4">Details</h2>
            <div className="max-w-2xl"><ClientDetails client={c} people={s.people} /></div>
          </section>
        </div>
        <aside>
          <section className="bg-warm p-5">
            <h2 className="h3 mb-1">Set up a project</h2>
            <p className="mb-4 text-sm text-ink-2">Pick a template to copy in its stages, steps, activities, outputs and default specialists. You can change anything afterwards, for this project only.</p>
            <NewProjectForm action={createProject.bind(null, c.id)} templates={s.templates.map((t) => ({ id: t.id, name: t.name, engagementType: t.engagementType }))} />
          </section>
        </aside>
      </div>
    </>
  );
}
