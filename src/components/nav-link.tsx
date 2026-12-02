"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function SideLink({ href, children, exact }: { href: string; children: React.ReactNode; exact?: boolean }) {
  const path = usePathname();
  const active = exact ? path === href : path === href || path.startsWith(href + "/");
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`flex min-h-[38px] items-center justify-between gap-2 px-3 text-sm transition-colors duration-200 ${active ? "bg-white font-medium text-ink" : "text-ink-2 hover:bg-white/60 hover:text-ink"}`}>
      {children}
    </Link>
  );
}
