import { notFound } from "next/navigation";
import { getState, templateById } from "@/lib/store";
import { agentsLite, lifecycleStats, peopleLite, stageLibrary } from "@/lib/lite";
import { PageHeader } from "@/components/ui";
import { LifecycleEditor } from "@/components/lifecycle-editor";
import { TemplateSettings } from "@/components/project-settings";

export default async function TemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = getState();
  const t = templateById(s, id);
  if (!t) notFound();
  const st = lifecycleStats(t.stages);
  const used = s.projects.filter((p) => p.templateId === t.id).length;
  return (
    <>
      <PageHeader eyebrow="Project template" title={t.name} back={{ href: "/admin/templates", label: "Project templates" }}>
        {st.steps} steps, {st.activities} activities, {st.outputs} outputs, {st.agents} agents. Used by {used} project{used === 1 ? "" : "s"}; changes here apply to new projects only.
      </PageHeader>
      <div className="mb-10"><TemplateSettings template={t} /></div>
      <LifecycleEditor container={{ kind: "template", id: t.id }} stages={t.stages} agents={agentsLite(s)} people={peopleLite(s)} library={stageLibrary()} />
    </>
  );
}
