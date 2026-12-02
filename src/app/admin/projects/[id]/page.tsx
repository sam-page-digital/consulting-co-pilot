import Link from "next/link";
import { notFound } from "next/navigation";
import { clientById, getState, projectById, templateById } from "@/lib/store";
import { createTemplate } from "@/lib/actions";
import { agentsLite, lifecycleStats, peopleLite, stageLibrary } from "@/lib/lite";
import { PageHeader, Stat } from "@/components/ui";
import { LifecycleEditor } from "@/components/lifecycle-editor";
import { ProjectSettings, ProjectTeam } from "@/components/project-settings";
import { ActionForm } from "@/components/fields";
import { ENGAGEMENT_NAME } from "@/lib/util";

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getState();
  const p = projectById(s, id);
  if (!p) notFound();
  const c = clientById(s, p.clientId);
  const t = p.templateId ? templateById(s, p.templateId) : undefined;
  const st = lifecycleStats(p.stages);
  return (
    <>
      <PageHeader eyebrow={<><Link href={`/admin/clients/${c?.id}`} className="link">{c?.name}</Link> · {ENGAGEMENT_NAME[p.engagementType]}</>} title={p.name} back={{ href: "/admin/projects", label: "Projects" }}>
        {t ? <>Lifecycle copied from <Link href={`/admin/templates/${t.id}`} className="link text-ink">{t.name}</Link>. Changes here apply to this project only.</> : "Built from scratch."}
      </PageHeader>

      <div className="mb-8 grid gap-px bg-line sm:grid-cols-3 xl:grid-cols-5">
        <Stat label="Steps" value={st.steps} />
        <Stat label="Activities" value={st.activities} />
        <Stat label="Outputs" value={st.outputs} hint={st.noAgent ? `${st.noAgent} drafted by people only` : "All have a drafting agent"} />
        <Stat label="Agents attached" value={st.agents} />
        <Stat label="Without a reviewer" value={st.noReviewer} hint="Every output needs a named reviewer" />
      </div>

      <details className="mb-10 border border-line">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium hover:bg-warm">Project settings, team and template</summary>
        <div className="grid gap-8 border-t border-line p-4 lg:grid-cols-3">
          <div><h3 className="h3 mb-3">Settings</h3><ProjectSettings project={p} /></div>
          <div><h3 className="h3 mb-3">Team</h3><ProjectTeam project={p} people={s.people} /></div>
          <div>
            <h3 className="h3 mb-1">Save as a template</h3>
            <p className="mb-3 text-sm text-ink-2">Reuse this project&apos;s lifecycle and agent set-up for the next one.</p>
            <ActionForm action={createTemplate} submit="Save as template" submitClass="btn-ghost">
              <input type="hidden" name="fromProjectId" value={p.id} />
              <label className="label" htmlFor="t-name">Template name</label>
              <input id="t-name" name="name" className="field" required />
            </ActionForm>
          </div>
        </div>
      </details>

      <h2 className="h2 mb-1">Lifecycle</h2>
      <p className="mb-6 max-w-3xl text-sm text-ink-2">Stages, steps, activities and outputs. Attach specialists to the activities they help with, and set which agent drafts each output and who signs it off.</p>
      <LifecycleEditor container={{ kind: "project", id: p.id }} stages={p.stages} agents={agentsLite(s)} people={peopleLite(s)} library={stageLibrary()} />
    </>
  );
}
