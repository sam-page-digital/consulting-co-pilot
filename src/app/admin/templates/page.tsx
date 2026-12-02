import Link from "next/link";
import { getState } from "@/lib/store";
import { createTemplate } from "@/lib/actions";
import { lifecycleStats } from "@/lib/lite";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/fields";
import { ENGAGEMENT_NAME, fmtDate } from "@/lib/util";

export default function Templates() {
  const s = getState();
  return (
    <>
      <PageHeader eyebrow="Admin" title="Project templates">
        A template sets the default stages, steps, activities, outputs and specialists for a type of project. New projects copy it; changing a template never changes existing projects.
      </PageHeader>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 xl:grid-cols-[minmax(0,1fr)_360px]">
        <table className="table-clean self-start">
          <thead><tr><th>Template</th><th>Type</th><th>Stages</th><th className="text-right">Outputs</th><th className="text-right">Agents</th><th className="text-right">Projects</th><th>Updated</th></tr></thead>
          <tbody>
            {s.templates.map((t) => {
              const st = lifecycleStats(t.stages);
              return (
                <tr key={t.id}>
                  <td><Link href={`/admin/templates/${t.id}`} className="font-medium link">{t.name}</Link><span className="block text-xs text-ink-2">{t.description}</span></td>
                  <td>{ENGAGEMENT_NAME[t.engagementType]}</td>
                  <td>{t.stages.map((x) => x.name).join(", ") || "–"}</td>
                  <td className="text-right tabular-nums">{st.outputs}</td>
                  <td className="text-right tabular-nums">{st.agents}</td>
                  <td className="text-right tabular-nums">{s.projects.filter((p) => p.templateId === t.id).length}</td>
                  <td className="whitespace-nowrap text-ink-2">{fmtDate(t.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <aside className="bg-warm p-5 self-start">
          <h2 className="h3 mb-3">New template</h2>
          <ActionForm action={createTemplate} submit="Create template" submitClass="btn-accent" className="space-y-3">
            <div><label className="label" htmlFor="nt-name">Name</label><input id="nt-name" name="name" className="field" required placeholder="For example: Programme management" /></div>
            <div><label className="label" htmlFor="nt-type">Engagement type</label>
              <select id="nt-type" name="engagementType" className="field">{Object.entries(ENGAGEMENT_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
            </div>
            <div><label className="label" htmlFor="nt-desc">Description</label><input id="nt-desc" name="description" className="field" /></div>
            <p className="hint">Starts empty. Add stages on the next page, or save a project as a template from its page.</p>
          </ActionForm>
        </aside>
      </div>
    </>
  );
}
