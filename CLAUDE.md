# CLAUDE.md

Read this first, every session. It applies to people as much as to Claude.

## What this is

The Consulting Co-pilot (working name). See README.md. Separate from 7DOTS in code, data, brand and IP: never copy 7DOTS client material, branding or proprietary thinking in.

## Hard rules

1. **Intelligence tool, not a PM tool.** No task boards, schedules, Gantt charts or resourcing. Dates come from the connected PM tool. Flag requests that drift that way.
2. **No client material in Git.** Real client set-up lives in `.data/` (git-ignored) or the database. Seed data is fictional.
3. **No secrets in Git.** Use `.env.local`; keep `.env.example` current with placeholders.
4. **Don't invent firm thinking.** Agent knowledge must come from the partners or approved sources. Anything drafted by Claude is marked as a draft for review.
5. **Every output has a named reviewer** before it reaches a client.
6. **Independent.** Agents that compare options use the same criteria for every route.
7. Work on a branch and open a PR. Ask before pushing to main, deleting files or rewriting history.

## Conventions

- British English, plain language, short sentences.
- Stage and step names (working): Define (Uncover, Clarify, Plan), Deliver (Prove, Build, Change), Sustain (Adopt, Measure, Evolve).
- Agent ids are kebab-case and unique across the bench (agents are not tied to a stage).
- Record decisions a teammate would otherwise have to ask about in `docs/decisions/`.
