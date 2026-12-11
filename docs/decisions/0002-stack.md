# 0002. Stack: Next.js, TypeScript, Tailwind, Claude

**Status:** Accepted for build step 1

Same stack as the Atlas prototype so the pattern carries over: Next.js 15 (App Router, server actions), React 19, TypeScript, Tailwind CSS. Claude through the official Anthropic SDK, with the model and effort set per agent in admin. Default model Claude Opus 5.5; server-side refusal fallbacks are on for models that support them. Hosting is open (Vercel is the likely choice, as for Atlas).
