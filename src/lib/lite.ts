import type { Stage, State } from "./types";
import { STAGE_LIBRARY } from "./seed";

export const agentsLite = (s: State) =>
  [...s.agents]
    .filter((a) => a.status !== "Retired")
    .sort((a, b) => s.groups.indexOf(a.group) - s.groups.indexOf(b.group) || a.name.localeCompare(b.name))
    .map((a) => ({ id: a.id, name: a.name, group: a.group, kind: a.kind, status: a.status }));

export const peopleLite = (s: State) => s.people.map((p) => ({ id: p.id, name: p.name }));
export const stageLibrary = () => STAGE_LIBRARY.map((x) => x.name);

/** Counts for a lifecycle: steps, activities, outputs, distinct agents, outputs with no drafting agent or reviewer. */
export function lifecycleStats(stages: Stage[]) {
  const agents = new Set<string>();
  let steps = 0, activities = 0, outputs = 0, noAgent = 0, noReviewer = 0;
  for (const st of stages) {
    if (st.orchestratorId) agents.add(st.orchestratorId);
    for (const sp of st.steps) {
      steps++;
      activities += sp.activities.length;
      outputs += sp.outputs.length;
      sp.activities.forEach((a) => a.agentIds.forEach((x) => agents.add(x)));
      for (const o of sp.outputs) {
        if (o.producerAgentId) agents.add(o.producerAgentId); else noAgent++;
        if (!o.reviewerId) noReviewer++;
        o.supportingAgentIds.forEach((x) => agents.add(x));
      }
    }
  }
  return { steps, activities, outputs, agents: agents.size, noAgent, noReviewer };
}
