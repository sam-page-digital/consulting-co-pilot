# Consulting Co-pilot (working name)

An AI co-pilot for a consulting-led partnership: consulting, forward AI engineering and organisation change, focused on every point where a client meets its customers. It makes a small senior team work like a much larger one. Agents do the research, synthesis, analysis and first drafts; consultants lead the client, make the judgement calls and sign off.

Built on the same pattern as Atlas Co-pilot (agent registry, knowledge hubs, review loop), with its own code, deployment, data and brand. Fully separate from 7DOTS.

**An intelligence tool, not a project management tool.** Tasks, schedules and resourcing stay in the PM tool, connected rather than rebuilt.

## Build order

| Step | What | Status |
|---|---|---|
| 1 | Admin: clients, projects and their lifecycle (stages, steps, activities, outputs), the agent bench, training and test bench, attaching agents to activities and outputs. Define stage and the Research, Discovery, Analysis and Commercial specialists for the igloo pilot | In progress: admin built |
| 2 | Team view, client view, intelligence log, client > programme > project structure | Not started |
| 3 | Deliver stage (AI engineering and change specialists), programme orchestrator and programme view | Not started |
| 4 | Sustain cycles, opportunity tracking, cross-project learnings | Not started |

## Run it

Node 20 or later:

```bash
npm install
npm run dev
```

Open http://localhost:3000. It starts with the starter bench (22 agents), a Define template and one fictional client. "Reset to starter data" on the admin overview puts it back.

Optional: copy `.env.example` to `.env.local` and set `ANTHROPIC_API_KEY` (a development key with a low monthly cap). The agent test bench then makes real Claude calls with each agent's model, effort, instructions and training. Without a key it runs offline at no cost.

## What the admin does

| Page | What you can do |
|---|---|
| Clients | Set up a client: name, sector, website, owner, summary, stakeholders. Set up its projects |
| Projects | Each project gets its own copy of a template's lifecycle. Add or remove stages (Define, Deliver, Sustain or custom), steps, activities (prep, run, feed back in) and outputs. Attach agents to activities; set the agent that drafts each output, supporting agents, the named reviewer, whether it is client-facing and what it is built from. Save a project as a template |
| Project templates | The defaults new projects copy. Same editor |
| Agents | The bench, by capability group. Add agents. For each: the contract (inputs, outputs, tools, reviewer), training (instructions, firm knowledge, good and poor examples, rubric, expert feedback folded into the instructions), the full prompt it runs with, a test bench with scoring, where it is used, and version history. Model, effort and budget per agent |

## Repository map

```
src/app/admin/     Admin pages
src/components/    UI, including the lifecycle editor and agent workspace
src/lib/           Data model (types.ts), starter data (seed.ts), store, server actions, Claude calls (ai.ts)
docs/decisions/    Decision records
.data/             Local state, git-ignored. Real client set-up never enters Git
```
