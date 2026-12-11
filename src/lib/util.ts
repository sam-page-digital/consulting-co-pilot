export const usd = (n: number) => (n < 1 ? `$${n.toFixed(2)}` : `$${n.toLocaleString("en-GB", { maximumFractionDigits: 2 })}`);
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
export const fmtDateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
export const initials = (name: string) => name.split(" ").map((p) => p[0]).slice(0, 2).join("");
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const slug = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const nowIso = () => new Date().toISOString();
export const ENGAGEMENT_NAME = { consulting: "Consulting project", programme: "Programme management", implementation: "Implementation" } as const;
export const PHASE_NAME = { prep: "Prep", run: "Run", "feed-back": "Feed back in" } as const;
