import Link from "next/link";
import { getState } from "@/lib/store";
import { SideLink } from "@/components/nav-link";
import { Avatar } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const s = getState();
  const me = s.people[0];
  const side = [
    { href: "/admin", label: "Overview", exact: true },
    { href: "/admin/clients", label: "Clients", n: s.clients.length },
    { href: "/admin/projects", label: "Projects", n: s.projects.length },
    { href: "/admin/templates", label: "Project templates", n: s.templates.length },
    { href: "/admin/agents", label: "Agents", n: s.agents.length },
    { href: "/admin/changes", label: "Changes" },
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 bg-white px-3 py-2">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-4 px-4 md:px-8">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span aria-hidden className="inline-block h-5 w-5 rounded-full bg-accent" />
            <span className="font-semibold">{s.firmName}</span>
            <span className="hidden border-l border-line-2 pl-2.5 text-sm text-ink-2 sm:inline">Admin</span>
          </Link>
          <span className="hidden text-[11px] uppercase tracking-eyebrow text-ink-3 md:inline">Working name</span>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <span className="hidden text-right leading-tight md:block"><span className="block font-medium">{me.name}</span><span className="block text-xs text-ink-2">{me.title}</span></span>
            <Avatar name={me.name} />
          </div>
        </div>
      </header>
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 gap-8 px-4 py-6 md:px-8 md:py-8 grid-cols-[minmax(0,1fr)] lg:grid-cols-[210px_minmax(0,1fr)]">
        <nav aria-label="Admin" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <ul className="flex gap-1 overflow-x-auto bg-warm p-1.5 lg:flex-col">
            {side.map((x) => (
              <li key={x.href} className="shrink-0">
                <SideLink href={x.href} exact={x.exact}>
                  <span>{x.label}</span>
                  {x.n !== undefined && <span className="text-xs tabular-nums text-ink-3">{x.n}</span>}
                </SideLink>
              </li>
            ))}
          </ul>
        </nav>
        <main id="main" className="min-w-0">{children}</main>
      </div>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-2 px-4 py-3 text-[11px] uppercase tracking-eyebrow text-ink-2 md:px-8">
          <span>Build step 1 · admin</span>
          <span>Private and confidential</span>
        </div>
      </footer>
    </div>
  );
}
