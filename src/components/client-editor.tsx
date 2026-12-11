"use client";

import { Trash2 } from "lucide-react";
import { addStakeholder, removeStakeholder, updateClient } from "@/lib/actions";
import type { Client, Person } from "@/lib/types";
import { ActionForm, BlurField, SaveSelect, useAction } from "./fields";

export function ClientDetails({ client, people }: { client: Client; people: Person[] }) {
  const save = (k: keyof Client) => (v: string) => updateClient(client.id, { [k]: v });
  return (
    <div className="space-y-4">
      <BlurField label="Client name" value={client.name} onSave={save("name")} />
      <div className="grid gap-4 sm:grid-cols-2">
        <BlurField label="Sector" value={client.sector} onSave={save("sector")} />
        <BlurField label="Website" value={client.website} onSave={save("website")} />
      </div>
      <BlurField label="Summary" value={client.summary} onSave={save("summary")} multiline />
      <SaveSelect label="Relationship owner" value={client.ownerId} onSave={save("ownerId")} options={people.map((p) => ({ value: p.id, label: p.name }))} />
    </div>
  );
}

export function Stakeholders({ client }: { client: Client }) {
  const { pending, run } = useAction();
  return (
    <div>
      {client.stakeholders.length > 0 && (
        <table className="table-clean mb-4">
          <thead><tr><th>Name</th><th>Role</th><th>Notes</th><th className="w-10"><span className="sr-only">Remove</span></th></tr></thead>
          <tbody>
            {client.stakeholders.map((x) => (
              <tr key={x.id}>
                <td className="font-medium">{x.name}</td><td>{x.role}</td><td className="text-ink-2">{x.notes}</td>
                <td><button className="btn-quiet btn-sm" disabled={pending} aria-label={`Remove ${x.name}`} onClick={() => run(() => removeStakeholder(client.id, x.id))}><Trash2 size={14} aria-hidden /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ActionForm action={(fd) => addStakeholder(client.id, fd)} submit="Add stakeholder" submitClass="btn-ghost" resetOnDone className="grid gap-2 sm:grid-cols-3">
        <input name="name" className="field" placeholder="Name" aria-label="Stakeholder name" required />
        <input name="role" className="field" placeholder="Role" aria-label="Role" />
        <input name="notes" className="field" placeholder="Notes, e.g. sponsor" aria-label="Notes" />
      </ActionForm>
    </div>
  );
}
