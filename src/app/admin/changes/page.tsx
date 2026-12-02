import { getState, personById } from "@/lib/store";
import { PageHeader } from "@/components/ui";
import { fmtDateTime } from "@/lib/util";

export default function Changes() {
  const s = getState();
  return (
    <>
      <PageHeader eyebrow="Admin" title="Changes">Every set-up change, newest first.</PageHeader>
      <table className="table-clean">
        <thead><tr><th className="w-44">When</th><th className="w-36">Who</th><th>What</th></tr></thead>
        <tbody>
          {s.audit.map((a, i) => (
            <tr key={i}><td className="whitespace-nowrap text-ink-2">{fmtDateTime(a.at)}</td><td>{personById(s, a.by)?.name ?? a.by}</td><td>{a.what}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
