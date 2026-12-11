import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { Agent, ModelInfo } from "./types";

// Test bench for an agent. With ANTHROPIC_API_KEY set it makes a real Claude call using the
// agent's model, effort, instructions and training. Without a key it returns an offline preview.

const FALLBACK_MODELS = new Set(["claude-opus-5-5", "claude-sonnet-5-5", "claude-fable-5-2"]);

/** The system prompt an agent runs with: instructions, then its training. */
export function systemPrompt(a: Agent): string {
  const parts = [a.instructions.trim()];
  if (a.inputs.length || a.outputs.length)
    parts.push(`## Your contract\nInputs: ${a.inputs.join("; ") || "none declared"}\nOutputs: ${a.outputs.join("; ") || "none declared"}`);
  if (a.knowledge.length)
    parts.push("## Firm knowledge\n" + a.knowledge.map((k) => `<knowledge title="${k.title}" kind="${k.kind}">\n${k.content}\n</knowledge>`).join("\n\n"));
  const good = a.examples.filter((e) => e.quality === "good");
  const poor = a.examples.filter((e) => e.quality === "poor");
  if (good.length) parts.push("## Examples of good work\n" + good.map((e) => `<example title="${e.title}">\n${e.content}\n</example>\nWhy it is good: ${e.note}`).join("\n\n"));
  if (poor.length) parts.push("## Examples to avoid\n" + poor.map((e) => `<example title="${e.title}">\n${e.content}\n</example>\nWhat is wrong with it: ${e.note}`).join("\n\n"));
  if (a.rubric.length) parts.push("## How your work is scored (1 to 5 each)\n" + a.rubric.map((r, i) => `${i + 1}. ${r}`).join("\n"));
  return parts.join("\n\n");
}

export async function runAgentTest(a: Agent, models: ModelInfo[], brief: string): Promise<{ output: string; live: boolean; model: string; costUsd: number }> {
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      live: false,
      model: a.model,
      costUsd: 0,
      output:
        `Offline preview. No ANTHROPIC_API_KEY is set, so no model was called.\n\n` +
        `With a key, ${a.name} (v${a.version}) would run on ${a.model} at ${a.effort} effort with:\n` +
        `- ${a.instructions.split(/\s+/).length} words of instructions\n` +
        `- ${a.knowledge.length} knowledge item${a.knowledge.length === 1 ? "" : "s"} and ${a.examples.length} example${a.examples.length === 1 ? "" : "s"}\n` +
        `- a ${a.rubric.length}-point rubric\n\nBrief: ${brief}`,
    };
  }
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: a.model,
    max_tokens: 16000,
    system: systemPrompt(a),
    output_config: { effort: a.effort },
    messages: [{ role: "user", content: `Test brief from the admin team. Treat the client and facts in it as fictional.\n\n${brief}` }],
    ...(FALLBACK_MODELS.has(a.model) ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
  });
  const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("\n\n");
  const m = models.find((x) => x.id === a.model);
  const cost = m ? (response.usage.input_tokens * m.inPerM + response.usage.output_tokens * m.outPerM) / 1e6 : 0;
  const refused = response.stop_reason === "refusal";
  return {
    live: true,
    model: response.model,
    costUsd: Math.round(cost * 10000) / 10000,
    output: refused ? `The model declined this brief${response.stop_details?.explanation ? `: ${response.stop_details.explanation}` : "."}` : text || "(No text returned.)",
  };
}
