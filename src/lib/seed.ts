import type { Activity, Agent, OutputDef, Stage, State, Step, Template } from "./types";

// Starting data: the Define bench needed for the igloo pilot, one Define template,
// and one fictional client so the admin has something to show. No real client material.

export const SEED_VERSION = 1;
const T0 = "2026-12-02T09:00:00.000Z";

type AgentSeed = Pick<Agent, "id" | "name" | "group" | "purpose" | "inputs" | "outputs" | "tools" | "rubric"> &
  Partial<Pick<Agent, "kind" | "reviewerId" | "model" | "effort" | "monthlyBudget" | "instructions">>;

const BASE_RUBRIC = ["Grounded in the sources, every claim cited", "Insight, not description", "Clear so-what for the client", "Plain British English, right length"];

function agent(a: AgentSeed): Agent {
  return {
    kind: "specialist",
    reviewerId: "sam",
    model: "claude-opus-5-5",
    effort: "medium",
    monthlyBudget: 40,
    instructions:
      `You are the ${a.name} agent on a small senior consulting team. ${a.purpose}\n\n` +
      "Work only from the client hub, the project hub and the firm knowledge you are given. Cite every claim with its source. " +
      "If the sources do not support a point, say what is missing instead of guessing. Write in plain British English, short sentences. " +
      "Judge every technology route on the same criteria; the firm is technology agnostic. End with what the reviewer should check.",
    status: "Draft",
    version: 1,
    knowledge: [],
    examples: [],
    feedback: [],
    versions: [{ version: 1, at: T0, by: "sam", note: "Created from the starter bench" }],
    tests: [],
    ...a,
    rubric: a.rubric.length ? a.rubric : BASE_RUBRIC,
  };
}

const R = ["Read client hub", "Read project hub"];

export const SEED_AGENTS: Agent[] = [
  agent({ id: "define-orchestrator", kind: "orchestrator", name: "Define orchestrator", group: "Orchestrators", purpose: "Plans each Define step, brings in the specialists the brief needs, checks their work and hands outputs to the named reviewer.", inputs: ["Brief and proposal", "Project template", "Client hub"], outputs: ["Step plan", "Specialist briefs"], tools: [...R, "Write to intelligence log"], rubric: ["Right specialists for the brief", "Briefs are specific and complete", "Nothing reaches the client unreviewed"], effort: "high" }),
  agent({ id: "client-scan", name: "Client scan", group: "Research", purpose: "Runs a large initial scan of the client and builds the client profile. Material the team feeds in always overrides the scan.", inputs: ["Client name and website"], outputs: ["Client profile"], tools: ["Web research", ...R], rubric: [] }),
  agent({ id: "sector-market", name: "Sector and market", group: "Research", purpose: "Explains the sector, its trends and how peers run the area in scope.", inputs: ["Client profile", "Brief"], outputs: ["Sector briefing"], tools: ["Web research", ...R], rubric: [] }),
  agent({ id: "competitor", name: "Competitor", group: "Research", purpose: "Profiles the client's competitors and how they meet their customers.", inputs: ["Client profile", "Competitor list from the client"], outputs: ["Competitor review"], tools: ["Web research", ...R], rubric: [] }),
  agent({ id: "vendor-landscape", name: "Vendor and product landscape", group: "Research", purpose: "Scans the platforms and vendors that could meet the requirements, on the same criteria for every route.", inputs: ["Requirements catalogue"], outputs: ["Landscape note"], tools: ["Web research", ...R], rubric: ["Same criteria for every route", "Grounded in the requirements", "Facts dated and cited", "No vendor favoured without evidence"] }),
  agent({ id: "news-monitor", name: "News monitor", group: "Research", purpose: "Keeps client news and industry news fresh, as separate areas of the client hub.", inputs: ["Client profile"], outputs: ["Client news", "Industry news"], tools: ["Web research"], rubric: [], model: "claude-haiku-5-5", effort: "low", monthlyBudget: 10 }),
  agent({ id: "workshop-designer", name: "Workshop designer", group: "Discovery", purpose: "Designs workshops: agenda, exercises and materials that get the evidence the step needs.", inputs: ["Brief", "Stakeholder map"], outputs: ["Workshop pack"], tools: [...R, "Miro"], rubric: ["Fits the objective of the step", "Right people, right time", "Exercises produce usable evidence", "Ready to run"] }),
  agent({ id: "interview-guide", name: "Interview guide", group: "Discovery", purpose: "Writes interview guides tailored to each stakeholder group.", inputs: ["Stakeholder map", "Brief"], outputs: ["Interview guides"], tools: R, rubric: ["Open, unbiased questions", "Covers the hypotheses to test", "Fits the time slot"] }),
  agent({ id: "interview-synthesis", name: "Interview synthesis", group: "Discovery", purpose: "Synthesises interview transcripts and notes into themes, pain points and quotes, with every point traced to its source.", inputs: ["Transcripts", "Interview notes"], outputs: ["Stakeholder findings"], tools: [...R, "Meeting transcription", "Write to intelligence log"], rubric: [] }),
  agent({ id: "stakeholder-mapper", name: "Stakeholder mapper", group: "Discovery", purpose: "Maps who decides, who influences and who is affected, and suggests who to interview first.", inputs: ["Client profile", "Brief", "Org chart if shared"], outputs: ["Stakeholder map"], tools: R, rubric: [] }),
  agent({ id: "process-mapper", name: "Current-state process mapper", group: "Analysis", purpose: "Maps the process as it runs today, from workshops and interviews: hand-offs, workarounds and pain points.", inputs: ["Workshop outputs", "Stakeholder findings"], outputs: ["Current-state process map"], tools: [...R, "Miro"], rubric: [], reviewerId: "david" }),
  agent({ id: "systems-data-mapper", name: "Systems and data mapper", group: "Analysis", purpose: "Maps systems, integrations and data flows, with data quality and ownership.", inputs: ["System documentation", "Workshop outputs"], outputs: ["Systems and data map"], tools: R, rubric: [], reviewerId: "david" }),
  agent({ id: "requirements-analyst", name: "Requirements analyst (MoSCoW)", group: "Analysis", purpose: "Builds the requirements catalogue, traced to findings, prioritised with MoSCoW.", inputs: ["Stakeholder findings", "Process map", "Future-state model"], outputs: ["MoSCoW requirements catalogue"], tools: R, rubric: ["Every requirement traced to a finding", "Testable and unambiguous", "MoSCoW reasoning shown", "No solution bias"], reviewerId: "david" }),
  agent({ id: "future-state-designer", name: "Future-state designer", group: "Analysis", purpose: "Designs the future-state model from the findings and the firm's principles.", inputs: ["Stakeholder findings", "Current-state maps"], outputs: ["Future-state model"], tools: R, rubric: [], reviewerId: "david" }),
  agent({ id: "options-appraiser", name: "Options appraiser", group: "Commercial", purpose: "Scores every option against the same criteria, traced to the requirements.", inputs: ["Requirements catalogue", "Landscape note", "Cost model"], outputs: ["Options appraisal"], tools: R, rubric: ["Same criteria and weights for every option", "Scores traced to requirements", "Risks shown per option", "Recommendation follows from the evidence"], effort: "high" }),
  agent({ id: "tco-modeller", name: "Total cost of ownership modeller", group: "Commercial", purpose: "Costs each option on the same 3- and 5-year basis, with every assumption logged.", inputs: ["Options", "Requirements catalogue", "Vendor pricing"], outputs: ["Cost of ownership model"], tools: R, rubric: ["Same basis for every option", "Assumptions explicit and sourced", "Totals add up", "Sensitivity shown"], effort: "high" }),
  agent({ id: "business-case-writer", name: "Business case writer", group: "Commercial", purpose: "Writes the business case from the requirements, options and cost model, and shows what it is built from.", inputs: ["Requirements catalogue", "Options appraisal", "Cost model"], outputs: ["Business case"], tools: R, rubric: [], effort: "high" }),
  agent({ id: "risk-assumptions", name: "Risk and assumptions", group: "Commercial", purpose: "Logs risks, mitigations and assumptions for each option and keeps the intelligence log current.", inputs: ["Options", "Project hub"], outputs: ["Risk and assumptions register"], tools: [...R, "Write to intelligence log"], rubric: [] }),
  agent({ id: "roadmap", name: "Roadmap", group: "Delivery support", purpose: "Builds a phased roadmap for the recommended route, including follow-on work.", inputs: ["Recommendation", "Requirements catalogue"], outputs: ["Roadmap"], tools: R, rubric: [] }),
  agent({ id: "partner-selection", name: "Partner selection and RFP", group: "Delivery support", purpose: "Sets out how to choose a delivery partner and drafts the RFP outline.", inputs: ["Recommendation", "Requirements catalogue"], outputs: ["Partner selection approach"], tools: R, rubric: [], reviewerId: "david" }),
  agent({ id: "playback-writer", name: "Playback and report writer", group: "Delivery support", purpose: "Writes the playback of findings, options and recommendation for the client view.", inputs: ["All step outputs"], outputs: ["Playback"], tools: R, rubric: [] }),
  agent({ id: "quality-reviewer", kind: "shared", name: "Quality reviewer", group: "Shared services", purpose: "Checks every output against the firm's principles and the playbook before a person reviews it.", inputs: ["Draft output", "Agent rubric"], outputs: ["Quality check"], tools: R, rubric: ["Catches unsupported claims", "Checks against the rubric", "Short, actionable notes"], model: "claude-sonnet-5-5" }),
];

// ---------- the Define template ----------

let n = 0;
const id = (p: string) => `${p}-${(++n).toString(36)}`;

function out(name: string, producer: string | null, opts: Partial<OutputDef> = {}): OutputDef {
  return { id: id("o"), name, description: "", clientFacing: true, producerAgentId: producer, supportingAgentIds: [], reviewerId: "sam", inputOutputIds: [], ...opts };
}
function act(name: string, phase: Activity["phase"], agentIds: string[], outputIds: string[] = [], description = ""): Activity {
  return { id: id("a"), name, description, phase, agentIds, outputIds };
}
function step(name: string, description: string, outputs: OutputDef[], acts: (o: OutputDef[]) => Activity[]): Step {
  return { id: id("s"), name, description, outputs, activities: acts(outputs) };
}

export function defineStage(): Stage {
  const uncoverOut = [
    out("Client profile", "client-scan", { clientFacing: false }),
    out("Stakeholder map", "stakeholder-mapper"),
    out("Stakeholder findings", "interview-synthesis", { reviewerId: "david" }),
    out("Current-state process map", "process-mapper", { reviewerId: "david" }),
    out("Systems and data map", "systems-data-mapper", { reviewerId: "david" }),
  ];
  const clarifyOut = [
    out("Future-state model", "future-state-designer", { reviewerId: "david" }),
    out("MoSCoW requirements catalogue", "requirements-analyst", { reviewerId: "david" }),
  ];
  const planOut = [
    out("Options appraisal", "options-appraiser", { supportingAgentIds: ["vendor-landscape"] }),
    out("Cost of ownership model", "tco-modeller"),
    out("Risk and assumptions register", "risk-assumptions", { clientFacing: false }),
    out("Business case", "business-case-writer"),
    out("Roadmap", "roadmap"),
    out("Partner selection approach", "partner-selection", { reviewerId: "david" }),
    out("Playback", "playback-writer"),
  ];
  // composite outputs show what they are built from
  clarifyOut[1].inputOutputIds = [uncoverOut[2].id, uncoverOut[3].id];
  planOut[0].inputOutputIds = [clarifyOut[1].id, planOut[1].id];
  planOut[3].inputOutputIds = [clarifyOut[1].id, planOut[0].id, planOut[1].id];
  planOut[6].inputOutputIds = [planOut[0].id, planOut[3].id, planOut[4].id];

  return {
    id: id("st"),
    name: "Define",
    orchestratorId: "define-orchestrator",
    cycles: false,
    steps: [
      step("Uncover", "Kick-off, discovery workshops, stakeholder interviews, current-state mapping.", uncoverOut, (o) => [
        act("Kick-off and client scan", "prep", ["client-scan", "sector-market", "competitor"], [o[0].id]),
        act("Stakeholder mapping", "prep", ["stakeholder-mapper"], [o[1].id]),
        act("Discovery workshops", "run", ["workshop-designer"], [o[3].id], "Workshop designer preps the pack; the team runs the session."),
        act("Stakeholder interviews", "run", ["interview-guide"], [], "Guides prepared per stakeholder group."),
        act("Synthesise interviews and workshops", "feed-back", ["interview-synthesis", "process-mapper", "systems-data-mapper"], [o[2].id, o[3].id, o[4].id]),
      ]),
      step("Clarify", "Future-state model, requirements, prioritisation workshop.", clarifyOut, (o) => [
        act("Draft future state and requirements", "prep", ["future-state-designer", "requirements-analyst"], [o[0].id]),
        act("Prioritisation workshop", "run", ["workshop-designer"], []),
        act("Finalise MoSCoW catalogue", "feed-back", ["requirements-analyst"], [o[1].id]),
      ]),
      step("Plan", "Options appraisal, cost of ownership, recommendation, roadmap, playback.", planOut, (o) => [
        act("Options and costs", "prep", ["vendor-landscape", "options-appraiser", "tco-modeller", "risk-assumptions"], [o[0].id, o[1].id, o[2].id]),
        act("Recommendation and business case", "prep", ["business-case-writer", "roadmap", "partner-selection"], [o[3].id, o[4].id, o[5].id]),
        act("Playback to the client", "run", ["playback-writer"], [o[6].id]),
      ]),
    ],
  };
}

/** Empty stages from the proposed lifecycle, for adding to a template or project. */
export const STAGE_LIBRARY: { name: string; cycles: boolean; steps: { name: string; description: string }[] }[] = [
  { name: "Define", cycles: false, steps: [
    { name: "Uncover", description: "Kick-off, discovery workshops, stakeholder interviews, current-state mapping." },
    { name: "Clarify", description: "Future-state model, requirements, prioritisation workshop." },
    { name: "Plan", description: "Options appraisal, cost of ownership, recommendation, roadmap, playback." } ] },
  { name: "Deliver", cycles: false, steps: [
    { name: "Prove", description: "Prototype or proof of concept to test the riskiest assumption." },
    { name: "Build", description: "Forward AI engineering alongside the client team, or overseeing a chosen partner." },
    { name: "Change", description: "Change impact, org design, roles, training, communications." } ] },
  { name: "Sustain", cycles: true, steps: [
    { name: "Adopt", description: "Embed new ways of working, track usage and blockers." },
    { name: "Measure", description: "Benefits against the business case." },
    { name: "Evolve", description: "Next improvements and new opportunities." } ] },
];

export function buildSeed(): State {
  n = 0;
  const template: Template = {
    id: "tpl-define",
    name: "Consulting project: Define",
    engagementType: "consulting",
    description: "Define only: Uncover, Clarify, Plan, with the Research, Discovery, Analysis and Commercial specialists. Built for the igloo pilot.",
    stages: [defineStage()],
    updatedAt: T0,
  };
  const projectStages: Stage[] = JSON.parse(JSON.stringify(template.stages));
  return {
    seedVersion: SEED_VERSION,
    seededAt: new Date().toISOString(),
    firmName: "Consulting Co-pilot",
    people: [
      { id: "sam", name: "Sam Page", title: "Partner", admin: true },
      { id: "david", name: "David Pirt", title: "Partner", admin: true },
    ],
    clients: [
      {
        id: "harbour-homes",
        name: "Harbour Homes (fictional)",
        sector: "Housebuilding",
        website: "https://example.com",
        summary: "A fictional regional housebuilder, used to show the admin. Replace with a real client set up through the form.",
        ownerId: "sam",
        stakeholders: [
          { id: "sh-1", name: "Alex Moore", role: "Sales Director", notes: "Sponsor" },
          { id: "sh-2", name: "Priya Shah", role: "Head of IT", notes: "Owns the systems estate" },
        ],
        createdAt: T0,
      },
    ],
    projects: [
      {
        id: "harbour-sales-define",
        clientId: "harbour-homes",
        name: "Sales Platform Define (demo)",
        engagementType: "consulting",
        summary: "Five weeks, Define only. Three routes: group CRM, alternative CRM, AI-owned build.",
        templateId: template.id,
        stages: projectStages,
        team: [{ personId: "sam", role: "Lead" }, { personId: "david", role: "Requirements and platforms" }],
        status: "setting-up",
        budget: 400,
        createdAt: T0,
      },
    ],
    templates: [template],
    agents: SEED_AGENTS,
    groups: ["Orchestrators", "Research", "Discovery", "Analysis", "Commercial", "AI engineering", "Organisation change", "Delivery support", "Firm", "Shared services"],
    tools: ["Read client hub", "Read project hub", "Write to intelligence log", "Web research", "Microsoft 365", "Google Workspace", "Slack", "Teams", "HubSpot", "Salesforce", "Meeting transcription", "Miro", "PM tool", "Code repository"],
    models: [
      { id: "claude-opus-5-5", name: "Claude Opus 5.5", inPerM: 4, outPerM: 20, note: "Default. Best for analysis and writing." },
      { id: "claude-sonnet-5-5", name: "Claude Sonnet 5.5", inPerM: 2, outPerM: 10, note: "Faster, cheaper, strong for most drafting." },
      { id: "claude-haiku-5-5", name: "Claude Haiku 5.5", inPerM: 0.1, outPerM: 0.5, note: "Cheapest. Monitoring and simple extraction." },
      { id: "claude-fable-5-2", name: "Claude Fable 5.2", inPerM: 8, outPerM: 40, note: "Most capable. For the hardest reasoning only." },
    ],
    audit: [{ at: T0, by: "system", what: "Starter bench, Define template and a fictional demo client loaded" }],
  };
}
