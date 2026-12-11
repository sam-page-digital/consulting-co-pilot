import Link from "next/link";
import type { AgentStatus } from "@/lib/types";
import { initials } from "@/lib/util";

export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`}>{children}</p>;
}

export function PageHeader({ eyebrow, title, children, actions, back }: { eyebrow?: React.ReactNode; title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-8">
      {back && <Link href={back.href} className="mb-4 inline-block text-sm text-ink-2 hover:text-ink">← {back.label}</Link>}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
          <h1 className="h1">{title}</h1>
          {children && <div className="mt-3 text-[16px] leading-[1.5] text-ink-2">{children}</div>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}

export function Avatar({ name, size = 30 }: { name: string; size?: number }) {
  return (
    <span aria-hidden className="inline-flex shrink-0 items-center justify-center rounded-full bg-warm font-semibold text-ink" style={{ width: size, height: size, fontSize: size > 40 ? 15 : 11 }}>
      {initials(name)}
    </span>
  );
}

const STATUS_CLS: Record<AgentStatus, string> = {
  Draft: "border border-line-2 text-ink-2",
  Testing: "border border-accent text-accent",
  Active: "bg-ink text-white",
  Paused: "border border-line-2 text-ink-2 line-through",
  Retired: "bg-warm text-ink-3",
};
export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  return <span className={`inline-block px-1.5 py-px text-[11px] font-semibold uppercase tracking-wide ${STATUS_CLS[status]}`}>{status}</span>;
}

export function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="bg-white p-4">
      <p className="eyebrow mb-2">{label}</p>
      <p className="text-[28px] font-semibold leading-none tabular-nums">{value}</p>
      {hint && <p className="hint mt-2">{hint}</p>}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-line-2 p-4 text-sm text-ink-2">{children}</p>;
}
