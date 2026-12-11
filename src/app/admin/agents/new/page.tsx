import { getState } from "@/lib/store";
import { createAgent } from "@/lib/actions";
import { PageHeader } from "@/components/ui";
import { ActionForm } from "@/components/fields";

export default function NewAgent() {
  const s = getState();
  return (
    <>
      <PageHeader eyebrow="Agents" title="Add an agent" back={{ href: "/admin/agents", label: "Agents" }}>
        Start with a name and what it does. On the next page you set its contract (inputs, outputs, tools, reviewer), then train and test it.
      </PageHeader>
      <ActionForm action={createAgent} submit="Add agent" submitClass="btn-accent" className="max-w-xl space-y-4">
        <div><label className="label" htmlFor="a-name">Name</label><input id="a-name" name="name" className="field" required placeholder="For example: Regulatory specialist" /></div>
        <div><label className="label" htmlFor="a-purpose">What it does, in one sentence</label><textarea id="a-purpose" name="purpose" className="field" rows={2} required placeholder="Checks recommendations against the client's regulatory obligations." /></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="a-group">Bench group</label>
            <input id="a-group" name="group" className="field" list="groups" defaultValue="Research" />
            <datalist id="groups">{s.groups.map((g) => <option key={g} value={g} />)}</datalist>
            <p className="hint mt-1">Pick one or type a new group.</p>
          </div>
          <div><label className="label" htmlFor="a-kind">Kind</label>
            <select id="a-kind" name="kind" className="field" defaultValue="specialist">
              <option value="specialist">Specialist</option>
              <option value="orchestrator">Orchestrator (runs a stage)</option>
              <option value="shared">Shared service</option>
            </select>
          </div>
        </div>
      </ActionForm>
    </>
  );
}
