"use client";

import type { EngagementType } from "@/lib/types";
import { ENGAGEMENT_NAME } from "@/lib/util";
import { ActionForm } from "./fields";

export function NewProjectForm({ action, templates }: { action: (fd: FormData) => Promise<unknown>; templates: { id: string; name: string; engagementType: EngagementType }[] }) {
  return (
    <ActionForm action={action} submit="Set up project" submitClass="btn-accent" className="space-y-3">
      <div><label className="label" htmlFor="p-name">Project name</label><input id="p-name" name="name" className="field" required placeholder="For example: Sales Platform Define" /></div>
      <div><label className="label" htmlFor="p-tpl">Template</label>
        <select id="p-tpl" name="templateId" className="field" defaultValue={templates[0]?.id ?? ""}>
          {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          <option value="">Blank: build the lifecycle from scratch</option>
        </select>
      </div>
      <div><label className="label" htmlFor="p-type">Engagement type</label>
        <select id="p-type" name="engagementType" className="field" defaultValue="">
          <option value="">Same as the template</option>
          {(Object.keys(ENGAGEMENT_NAME) as EngagementType[]).map((k) => <option key={k} value={k}>{ENGAGEMENT_NAME[k]}</option>)}
        </select>
      </div>
      <div><label className="label" htmlFor="p-sum">Summary</label><textarea id="p-sum" name="summary" className="field" rows={2} /></div>
      <div><label className="label" htmlFor="p-bud">Monthly agent budget (US$)</label><input id="p-bud" name="budget" className="field w-32" inputMode="decimal" defaultValue="300" /></div>
    </ActionForm>
  );
}
