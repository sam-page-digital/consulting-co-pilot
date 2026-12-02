import { getState } from "@/lib/store";
import { createClient } from "@/lib/actions";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/fields";

export default function NewClient() {
  const s = getState();
  return (
    <>
      <PageHeader eyebrow="Clients" title="Set up a client" back={{ href: "/admin/clients", label: "Clients" }}>
        Start with the basics. You can add stakeholders and projects on the next page. Material the team feeds in later always overrides what the client scan finds.
      </PageHeader>
      <ActionForm action={createClient} submit="Set up client" submitClass="btn-accent" className="max-w-xl space-y-4">
        <div><label className="label" htmlFor="c-name">Client name</label><input id="c-name" name="name" className="field" required /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="c-sector">Sector</label><input id="c-sector" name="sector" className="field" placeholder="For example: Housebuilding" /></div>
          <div><label className="label" htmlFor="c-web">Website</label><input id="c-web" name="website" className="field" placeholder="https://" /></div>
        </div>
        <div><label className="label" htmlFor="c-owner">Relationship owner</label>
          <select id="c-owner" name="ownerId" className="field">{s.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        </div>
        <div><label className="label" htmlFor="c-sum">Summary</label><textarea id="c-sum" name="summary" className="field" rows={3} placeholder="Who they are and why they came to us." /></div>
      </ActionForm>
    </>
  );
}
