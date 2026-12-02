"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";

/** Runs a server action, then refreshes the page data. Shows a short "Saved". */
export function useAction() {
  const [pending, start] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const run = (fn: () => Promise<unknown>) =>
    start(async () => {
      setError(null);
      try {
        await fn();
        setSaved(true);
        router.refresh();
        setTimeout(() => setSaved(false), 1500);
      } catch (e) {
        const msg = (e as Error).message;
        if (!msg.includes("NEXT_REDIRECT")) setError(msg);
      }
    });
  return { pending, saved, error, run };
}

export function SaveState({ pending, saved, error }: { pending?: boolean; saved?: boolean; error?: string | null }) {
  if (error) return <span className="text-xs font-medium text-risk" role="alert">{error}</span>;
  if (pending) return <Loader2 size={14} className="animate-spin text-ink-2" aria-label="Saving" />;
  if (saved) return <span className="inline-flex items-center gap-1 text-xs text-ok" role="status"><Check size={12} aria-hidden /> Saved</span>;
  return null;
}

/** A text field that saves when you leave it, if it changed. */
export function BlurField({ value, onSave, label, multiline, placeholder, className = "", bare, rows = 3, hideLabel }: { value: string; onSave: (v: string) => Promise<unknown>; label: string; multiline?: boolean; placeholder?: string; className?: string; bare?: boolean; rows?: number; hideLabel?: boolean }) {
  const [v, setV] = useState(value);
  const { pending, saved, error, run } = useAction();
  useEffect(() => setV(value), [value]);
  const commit = () => { if (v !== value) run(() => onSave(v)); };
  const cls = `${bare ? "field-bare" : "field"} ${className}`;
  return (
    <div className="relative">
      <label className={hideLabel || bare ? "sr-only" : "label"}>{label}</label>
      {multiline ? (
        <textarea className={cls} rows={rows} value={v} placeholder={placeholder} aria-label={label} onChange={(e) => setV(e.target.value)} onBlur={commit} />
      ) : (
        <input className={cls} value={v} placeholder={placeholder} aria-label={label} onChange={(e) => setV(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} />
      )}
      <span className="absolute right-1 top-1"><SaveState pending={pending} saved={saved} error={error} /></span>
    </div>
  );
}

/** A select that saves as soon as it changes. */
export function SaveSelect({ value, onSave, label, options, className = "", hideLabel, placeholder }: { value: string; onSave: (v: string) => Promise<unknown>; label: string; options: { value: string; label: string; group?: string }[]; className?: string; hideLabel?: boolean; placeholder?: string }) {
  const { pending, saved, error, run } = useAction();
  const groups = [...new Set(options.map((o) => o.group ?? ""))];
  return (
    <span className="inline-flex items-center gap-2">
      <label className={hideLabel ? "sr-only" : "label mb-0"}>{label}</label>
      <select className={`field w-auto py-1.5 ${className}`} aria-label={label} value={value} disabled={pending} onChange={(e) => run(() => onSave(e.target.value))}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {groups.map((g) =>
          g ? (
            <optgroup key={g} label={g}>{options.filter((o) => o.group === g).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</optgroup>
          ) : (
            options.filter((o) => !o.group).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)
          ),
        )}
      </select>
      <SaveState pending={pending} saved={saved} error={error} />
    </span>
  );
}

/** A server-action form with a pending state and inline errors. */
export function ActionForm({ action, children, className = "", submit, submitClass = "btn-dark", resetOnDone }: { action: (fd: FormData) => Promise<unknown>; children: React.ReactNode; className?: string; submit: string; submitClass?: string; resetOnDone?: boolean }) {
  const { pending, error, run } = useAction();
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        run(async () => { await action(fd); if (resetOnDone) form.reset(); });
      }}
    >
      {children}
      <div className="mt-4 flex items-center gap-3">
        <button className={submitClass} disabled={pending}>{pending ? <Loader2 size={16} className="animate-spin" aria-hidden /> : null}{submit}</button>
        {error && <span className="text-sm font-medium text-risk" role="alert">{error}</span>}
      </div>
    </form>
  );
}
