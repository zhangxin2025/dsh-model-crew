/**
 * Model Crew for DeepSeek Harness.
 *
 * A planner model decomposes a goal into tasks and assigns each to the best-fit
 * executor model using an editable capability registry (strengths / avoid /
 * reference). Executors are spawned as ordinary subagents on their own model
 * routes, run in parallel up to a concurrency cap, and inherit the session
 * preset — so every executor can read skills. This plugin leverages the host's
 * built-in subagent service rather than reimplementing agent spawning.
 *
 * @module dsh-model-crew
 */
import z from '@deepseek-ai/schemastery';
import { createOrchestrator, stateRootOf } from './orchestrator.js';
import { createModelManager } from './models.js';
import { registerCrewTools } from './tools.js';
import { registerCrewWeb } from './web.js';
import { plannerProtocol } from './prompt.js';
import { loadProfiles } from './profiles.js';

export const name = 'model-crew';
export const inject = ['tools', 'llm', 'subagents', 'systemPrompt', 'agents'];

export const Config = z.object({
  stateDir: z.string().default('.model-crew'),
  executorProvider: z.string().default('spawn'),
  maxConcurrency: z.natural().min(1).default(3),
  maxConsults: z.natural().min(1).max(3).default(2),
  fallbackOnError: z.boolean().default(true),
  runHistoryLimit: z.natural().max(100).default(10),
  promptSectionOrder: z.natural().default(118),
});

export function apply(ctx, config) {
  const resolved = {
    stateDir: config.stateDir ?? '.model-crew',
    executorProvider: config.executorProvider ?? 'spawn',
    maxConcurrency: config.maxConcurrency ?? 3,
    maxConsults: config.maxConsults ?? 2,
    fallbackOnError: config.fallbackOnError ?? true,
    runHistoryLimit: config.runHistoryLimit ?? 10,
    promptSectionOrder: config.promptSectionOrder ?? 118,
  };
  const orchestrator = createOrchestrator({ ctx, config: resolved });
  const modelManager = createModelManager({ ctx });

  // Model-facing tools (planner drives the crew through these).
  ctx.effect(() => registerCrewTools(ctx, { orchestrator, config: resolved, modelManager }), 'model-crew: tools');

  // Planner protocol for the lead agent. Subagents (executors) never see it;
  // they receive their task contract via the initial prompt + a per-agent section.
  ctx.effect(() => ctx.systemPrompt.section({
    name: 'model-crew:planner',
    order: resolved.promptSectionOrder,
    text: ({ agent }) => {
      const isSubagent = agent?.session?.header?.parentSession !== undefined;
      if (isSubagent || orchestrator.isExecutor(agent)) return '';
      let profiles = [];
      try { profiles = loadProfiles(stateRootOf(agent, resolved)); } catch { /* fall back to empty */ }
      return plannerProtocol(profiles);
    },
  }), 'model-crew: planner prompt');

  // Attach executor capabilities (per-agent prompt section + optional tool deny)
  // when a spawned executor is admitted; hydrate any already-live agents.
  ctx.on('agent/created', (payload) => {
    const agent = payload?.agent ?? payload;
    if (agent) orchestrator.attachExecutor(agent);
  });
  try { for (const agent of ctx.agents.list()) orchestrator.attachExecutor(agent); } catch { /* agents not ready */ }

  // Authenticated web routes for the panel (registered lazily once services bind).
  ctx.effect(() => registerCrewWeb(ctx, { orchestrator, config: resolved, modelManager }), 'model-crew: web');

  // Tear down runs + retries when the plugin scope disposes.
  ctx.effect(() => () => orchestrator.dispose(), 'model-crew: dispose');
}
