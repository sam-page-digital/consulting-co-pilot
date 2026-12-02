"use client";

import { setProjectTeam, updateProject, updateTemplate } from "@/lib/actions";
import type { EngagementType, Person, Project, Template } from "@/lib/types";
import { ENGAGEMENT_NAME } from "@/lib/util";
import { BlurField, SaveSelect, useAction, SaveState } from "./fields";
import { Trash2 } from "lucide-react";

const TYPES = (Object.keys(ENGAGEMENT_NAME) as EngagementType[]).map((k) => ({ value: k, label: ENGAGEMENT_NAME[k] }));

export function ProjectSettings({ project }: { project: Project }) {
  return (
    <div className="space-y-4">
      <BlurField label="Project name" value={project.name} onSave={(v) => updateProject(project.id, { name: v })} />
      <BlurField label="Summary" value={project.summary} multiline rows={2} onSave={(v) => updateProject(project.id, { summary: v })} />
      <div className="flex flex-wrap gap-4">
        <SaveSelect label="Type" value={project.engagementType} options={TYPES} onSave={(v) => updateProject(project.id, { engagementType: v as EngagementType })} />
        <SaveSelect label="Status" value={project.status} options={[{ value: "setting-up", label: "Setting up" }, { value: "active", label: "Active" }, { value: "completed", label: "Completed" }]} onSave={(v) => updateProject(project.id, { status: v as Project["status"] })} />
      </div>
      <div className="max-w-[220px]"><BlurField label="Monthly agent budget (US$)" value={String(project.budget)} onSave={(v) => updateProject(project.id, { budget: Number(v) || 0 })} /></div>
    </div>
  );
}

export function ProjectTeam({ project, people }: { project: Project; people: Person[] }) {
  const { pending, saved, error, run } = useAction();
  const free = people.filter((p) => !project.team.some((m) => m.personId === p.id));
  const set = (team: Project["team"]) => run(() => setProjectTeam(project.id, team));
  return (
    <div>
      <ul className="mb-3 space-y-2">
        {project.team.map((m, i) => (
          <li key={m.personId} className="flex items-center gap-2 text-sm">
            <span className="w-28 font-medium">{people.find((p) => p.id === m.personId)?.name}</span>
            <input className="field flex-1 py-1" aria-label="Role" defaultValue={m.role} onBlur={(e) => e.target.value !== m.role && set(project.team.map((x, j) => (j === i ? { ...x, role: e.target.value } : x)))} />
            <button className="btn-quiet btn-sm" aria-label="Remove from team" onClick={() => set(project.team.filter((_, j) => j !== i))}><Trash2 size={14} aria-hidden /></button>
          </li>
        ))}
      </ul>
      {free.length > 0 && (
        <select className="field w-auto py-1 text-sm" aria-label="Add a person" value="" onChange={(e) => e.target.value && set([...project.team, { personId: e.target.value, role: "" }])}>
          <option value="">+ Add a person</option>
          {free.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      )}
      <SaveState pending={pending} saved={saved} error={error} />
    </div>
  );
}

export function TemplateSettings({ template }: { template: Template }) {
  return (
    <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto]">
      <BlurField label="Template name" value={template.name} onSave={(v) => updateTemplate(template.id, { name: v })} />
      <BlurField label="Description" value={template.description} onSave={(v) => updateTemplate(template.id, { description: v })} />
      <div className="self-end"><SaveSelect label="Type" value={template.engagementType} options={TYPES} onSave={(v) => updateTemplate(template.id, { engagementType: v as EngagementType })} /></div>
    </div>
  );
}
