/** Model-facing tools the planner uses to drive a multi-model crew. */
import { defineTool } from '@deepseek-ai/dsh-tools';
import { stateRootOf } from './orchestrator.js';
import { loadProfiles, getProfile, upsertProfile, removeProfile } from './profiles.js';
import { planTemplates, getPlanTemplate } from './templates.js';

function requireAgent(exec) {
  if (!exec.agent) throw new Error('crew tools require a calling agent (exec.agent was undefined)');
  return exec.agent;
}

/** Tool structured output must be lossless JSON: strip undefined / non-finite numbers. */
const jsonSafe = (value) => JSON.parse(JSON.stringify(value));
const clean = (fn) => async (args, exec) => jsonSafe(await fn(args, exec));

const profileSchema = {
  type: 'object', additionalProperties: false,
  description: 'A capability profile. provider+model must be set together (or both empty to inherit/assign later).',
  properties: {
    id: { type: 'string', description: 'Stable slug id; derived from name when omitted.' },
    name: { type: 'string', description: 'Display name.' },
    provider: { type: 'string', description: 'Model provider id (optional).' },
    model: { type: 'string', description: 'Model id (optional, set with provider).' },
    reasoningEffort: { type: 'string', description: 'Optional reasoning effort for this route. Leave empty to use the model default (recommended; some models reject a forced effort).' },
    strengths: { type: 'array', items: { type: 'string' }, description: 'What this model/role is good at.' },
    avoid: { type: 'array', items: { type: 'string' }, description: 'What this executor must NOT do.' },
    reference: { type: 'string', description: 'Reference guidance / materials for this role.' },
    skills: { type: 'array', items: { type: 'string' }, description: 'Recommended skill names to load.' },
    denyTools: { type: 'array', items: { type: 'string' }, description: 'Optional tool names to hard-deny for this executor.' },
    notes: { type: 'string', description: 'Free-form notes.' },
  },
};

const taskSchema = {
  type: 'object', additionalProperties: false,
  properties: {
    id: { type: 'string', required: true, description: 'Local id (letters/digits/_/-), referenced by dependsOn.' },
    title: { type: 'string', description: 'Short task title.' },
    instructions: { type: 'string', description: 'What the executor must do.' },
    deliverable: { type: 'string', description: 'Expected output / acceptance.' },
    profile: { type: 'string', description: 'Capability profile id to use for guidance + route.' },
    provider: { type: 'string', description: 'Explicit provider override (set with model).' },
    model: { type: 'string', description: 'Explicit model override (set with provider).' },
        reasoningEffort: { type: 'string', description: 'Optional reasoning effort override. Only set when explicitly requested; leave empty to use the model default (models without reasoning-effort support reject values like "medium").' },
    dependsOn: { type: 'array', items: { type: 'string' }, description: 'Task ids that must finish first.' },
    skills: { type: 'array', items: { type: 'string' }, description: 'Skills this executor should load.' },
  },
};

const ok = (text) => [{ type: 'text', text }];

export function registerCrewTools(ctx, { orchestrator, config, modelManager }) {
  const disposers = [];

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_profiles',
    description: 'Manage the model capability registry (profiles) and discover available model routes. op=list returns all profiles; op=get returns one by id; op=set creates/updates a profile (strengths/avoid/reference/skills/route); op=remove deletes by id; op=models lists provider/model routes available to this session. Profiles tell the planner what each model is good at and must not do.',
    parameters: {
      op: { type: 'string', required: true, enum: ['list', 'get', 'set', 'remove', 'models'], description: 'Operation.' },
      id: { type: 'string', description: 'Profile id for get/remove.' },
      profile: profileSchema,
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(renderProfilesResult(v)) },
    execute: clean(async (args, exec) => {
      const agent = requireAgent(exec);
      const root = stateRootOf(agent, config);
      switch (args.op) {
        case 'list': return { profiles: loadProfiles(root) };
        case 'get': {
          const p = getProfile(root, String(args.id ?? ''));
          if (!p) throw new Error(`profile "${args.id}" not found`);
          return { profile: p };
        }
        case 'set': {
          if (!args.profile || typeof args.profile !== 'object') throw new Error('op=set requires a profile object');
          return { profile: upsertProfile(root, args.profile) };
        }
        case 'remove': {
          const removed = removeProfile(root, String(args.id ?? ''));
          if (!removed) throw new Error(`profile "${args.id}" not found`);
          return { removed: args.id };
        }
        case 'models': return orchestrator.availableModels();
        default: throw new Error(`unknown op "${args.op}"`);
      }
    }),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_plan',
    description: 'Set or read the crew plan. op=set replaces the plan with a goal and a task list; each task assigns a profile (or explicit provider/model), optional dependsOn, and skills. op=get returns the current plan. op=clear removes it. op=templates lists built-in workflow templates; op=apply applies one as the plan. Assign different models to different tasks to use their strengths; respect each profile\'s avoid list.',
    parameters: {
      op: { type: 'string', required: true, enum: ['set', 'get', 'clear', 'templates', 'apply'], description: 'Operation.' },
      goal: { type: 'string', description: 'Overall goal (op=set).' },
      tasks: { type: 'array', items: taskSchema, description: 'Task list (op=set), 1-24 tasks.' },
      template: { type: 'string', description: 'Template id (op=apply), from op=templates.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(renderPlanResult(v)) },
    execute: clean(async (args, exec) => {
      const agent = requireAgent(exec);
      switch (args.op) {
        case 'set': {
          const plan = orchestrator.setPlan(agent, { goal: args.goal, tasks: args.tasks });
          return { plan, note: 'Plan saved. Show the allocation to the user, then call crew_run to start.' };
        }
        case 'get': return { plan: orchestrator.getPlan(agent) };
        case 'clear': {
          const root = stateRootOf(agent, config);
          const { writeJsonAtomic } = await import('./util.js');
          writeJsonAtomic(`${root}/plan.json`, null);
          return { cleared: true };
        }
        case 'templates': return { templates: planTemplates() };
        case 'apply': {
          const template = getPlanTemplate(String(args.template ?? '').trim());
          if (!template) throw new Error(`unknown template "${args.template}" (use op=templates to list)`);
          const plan = orchestrator.setPlan(agent, { goal: args.goal, tasks: template.tasks });
          return { plan, template: template.id, note: `Applied template "${template.name}". Show the allocation to the user, then call crew_run to start.` };
        }
        default: throw new Error(`unknown op "${args.op}"`);
      }
    }),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_run',
    description: 'Start the crew: spawn executor subagents in parallel on their assigned model routes (respecting dependencies and the concurrency cap), then optionally run a review stage. Returns immediately; work runs in the background and completion notices wake you. Use crew_status to collect results. Normally requires a plan set via crew_plan. If a commander model is configured (crew_config), pass autoPlan=true with a goal to let the commander build the plan itself. Pass retryFailed=true to re-run only the failed/skipped tasks of the previous run (done tasks keep their results).',
    parameters: {
      autoPlan: { type: 'boolean', description: 'Let the configured commander model create the plan from the goal before executing (requires a commander set via crew_config).' },
      goal: { type: 'string', description: 'Overall goal for commander auto-planning (used with autoPlan).' },
      retryFailed: { type: 'boolean', description: 'Re-run only the failed/skipped tasks of the previous run as a new run.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(v.retried ? `Retry run ${v.runId}: re-running ${v.retried.length} task(s), keeping ${v.kept.length}. ${v.note}` : `Crew run ${v.runId} (${v.phase}): ${v.started.length}/${v.total} executors dispatched. ${v.note}`) },
    execute: clean(async (args, exec) => {
      const agent = requireAgent(exec);
      if (args.retryFailed) return orchestrator.retryFailed(agent);
      return orchestrator.run(agent, { autoPlan: Boolean(args.autoPlan), goal: args.goal });
    }),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_config',
    description: 'Read or set the crew roles: the commander (总指挥) model that can plan/integrate, and the reviewer (审查者) that judges executor results. op=get returns the current config; op=set updates it. commander/reviewer are {provider,model,reasoningEffort?} or null; reviewer may also be the string "commander" (the commander reviews). review.enabled turns the review stage on; review.maxRounds (1-3) bounds repair-and-re-review; review.integrate lets the commander produce a final integrated deliverable after review.',
    parameters: {
      op: { type: 'string', required: true, enum: ['get', 'set'], description: 'Operation.' },
      commander: { type: 'object', additionalProperties: false, description: 'Commander route {provider,model,reasoningEffort?} or null (=the lead agent).', properties: { provider: { type: 'string' }, model: { type: 'string' }, reasoningEffort: { type: 'string' } } },
      reviewer: { type: 'string', description: 'Reviewer route as "provider/model", or "commander", or "none". Ignored if reviewerRoute object given.' },
      reviewerRoute: { type: 'object', additionalProperties: false, description: 'Reviewer route {provider,model,reasoningEffort?} or null.', properties: { provider: { type: 'string' }, model: { type: 'string' }, reasoningEffort: { type: 'string' } } },
      reviewEnabled: { type: 'boolean', description: 'Enable the review stage.' },
      maxRounds: { type: 'number', description: 'Max review rounds 1-3 (repair-and-re-review).' },
      integrate: { type: 'boolean', description: 'Commander integrates a final deliverable after review.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(renderCrewConfig(v)) },
    execute: clean(async (args, exec) => {
      const agent = requireAgent(exec);
      if (args.op === 'get') return { crew: orchestrator.getCrew(agent) };
      if (args.op === 'set') {
        const current = orchestrator.getCrew(agent);
        const next = { ...current, review: { ...current.review } };
        if (args.commander !== undefined) next.commander = args.commander;
        if (args.reviewerRoute !== undefined) next.reviewer = args.reviewerRoute;
        else if (args.reviewer !== undefined) {
          const r = String(args.reviewer).trim();
          if (r === '' || r === 'none') next.reviewer = null;
          else if (r === 'commander') next.reviewer = 'commander';
          else if (r.includes('/')) { const [provider, model] = r.split('/'); next.reviewer = { provider: provider.trim(), model: model.trim() }; }
          else throw new Error('reviewer must be "provider/model", "commander", or "none"');
        }
        if (args.reviewEnabled !== undefined) next.review.enabled = Boolean(args.reviewEnabled);
        if (args.maxRounds !== undefined) next.review.maxRounds = Number(args.maxRounds);
        if (args.integrate !== undefined) next.review.integrate = Boolean(args.integrate);
        return { crew: orchestrator.setCrew(agent, next) };
      }
      throw new Error(`unknown op "${args.op}"`);
    }),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_models',
    description: 'Manage model provider routes from inside the plugin (the same host config the Settings → Models page writes). op=list lists configurable providers and their models; op=discover interrogates a base URL for available models; op=add registers a custom provider route (api protocol + baseURL + API key + model ids) so it becomes usable by the crew; op=remove deletes a custom route. Adding models requires the host settings/credentials services.',
    parameters: {
      op: { type: 'string', required: true, enum: ['list', 'discover', 'add', 'remove'], description: 'Operation.' },
      provider: { type: 'string', description: 'Provider route id (lowercase letters/digits/hyphens).' },
      displayName: { type: 'string', description: 'Human-friendly provider name (op=add).' },
      api: { type: 'string', enum: ['openai-completions', 'openai-responses', 'anthropic-messages', 'google-generative-ai'], description: 'Wire protocol (op=add/discover); default openai-completions.' },
      baseURL: { type: 'string', description: 'API base URL (op=add/discover).' },
      apiKey: { type: 'string', description: 'API key (op=add stores it as a credential; op=discover uses it one-shot). Never returned.' },
      apiKeyEnv: { type: 'string', description: 'Optional credential reference name to use instead of the conventional one.' },
      models: { type: 'array', items: { type: 'string' }, description: 'Model ids to register (op=add). Use op=discover to find them.' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(renderModelsResult(v)) },
    execute: clean(async (args, exec) => {
      requireAgent(exec);
      const manager = modelManager;
      if (!manager) throw new Error('model management is unavailable on this host');
      switch (args.op) {
        case 'list': return manager.list();
        case 'discover': return manager.discover({ provider: args.provider, baseURL: args.baseURL, api: args.api, apiKey: args.apiKey });
        case 'add': return manager.add({ provider: args.provider, displayName: args.displayName, api: args.api, baseURL: args.baseURL, apiKey: args.apiKey, apiKeyEnv: args.apiKeyEnv, models: args.models });
        case 'remove': return manager.remove({ provider: args.provider });
        default: throw new Error(`unknown op "${args.op}"`);
      }
    }),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_status',
    description: 'Read the current plan and the latest run: each task\'s status (pending/running/done/failed/skipped), assigned route, result text, and errors. Use this to collect executor results after completion notices, then integrate them into the final deliverable.',
    parameters: {},
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(renderStatus(v)) },
    execute: clean(async (_args, exec) => orchestrator.status(requireAgent(exec))),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_stop',
    description: 'Stop the running crew: abort in-flight executors and mark unfinished tasks skipped. Use when the user cancels or the plan must change mid-run.',
    parameters: {},
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(v.stopped ? `Crew run ${v.runId} stopped.` : v.note) },
    execute: clean(async (_args, exec) => orchestrator.stop(requireAgent(exec))),
  })));

  disposers.push(ctx.tools.register(defineTool({
    name: 'crew_consult',
    description: 'Executor mid-task consult: report a blocker to the commander (总指挥) model and receive guidance, then continue your task. Bounded to a few calls per task (default 2, configured by maxConsults). Only usable by a running crew executor. Describe the problem and what you already tried in question; optional context adds detail. Returns {allowed, guidance, round, remaining}. If allowed=false, proceed with your best judgment instead of retrying.',
    parameters: {
      question: { type: 'string', required: true, description: 'The blocker/question for the commander, including what you already tried.' },
      context: { type: 'string', description: 'Optional extra context (error text, partial output, constraints).' },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v) => ok(renderConsult(v)) },
    execute: clean(async (args, exec) => orchestrator.consult(requireAgent(exec), { question: args.question, context: args.context })),
  })));

  return () => { for (const d of disposers) { try { d(); } catch { /* ignore */ } } };
}

function renderConsult(v) {
  if (!v.allowed) return `Consult not available: ${v.note ?? 'unknown reason'}`;
  return `Commander guidance (round ${v.round}, ${v.remaining} left):\n${v.guidance ?? '(empty)'}`;
}

function renderProfilesResult(v) {
  if (v.profiles) {
    if (!v.profiles.length) return 'No profiles yet.';
    return v.profiles.map((p) => `${p.id} (${p.name}) route=${p.provider && p.model ? p.provider + '/' + p.model : 'inherit'}\n  strengths: ${(p.strengths || []).join('; ') || '—'}\n  avoid: ${(p.avoid || []).join('; ') || '—'}`).join('\n');
  }
  if (v.profile) return `Saved profile ${v.profile.id} (${v.profile.name}).`;
  if (v.removed) return `Removed profile ${v.removed}.`;
  if (v.providers) {
    return v.providers.map((p) => `${p.provider}: ${(p.models || []).map((m) => m.id).join(', ') || '(no advertised models)'}`).join('\n') || 'No providers available.';
  }
  return JSON.stringify(v);
}

function renderPlanResult(v) {
  if (v.cleared) return 'Plan cleared.';
  if (v.templates) {
    return v.templates.map((t) => `- ${t.id} (${t.name}${t.nameZh ? ` / ${t.nameZh}` : ''}): ${t.tasks.length} tasks → ${t.tasks.map((x) => x.profile ?? 'inherit').join(' → ')}\n    ${t.description ?? ''}`).join('\n');
  }
  const plan = v.plan;
  if (!plan) return 'No plan set.';
  const lines = [`Goal: ${plan.goal || '(none)'}${v.template ? ` [template: ${v.template}]` : ''}`];
  for (const t of plan.tasks) {
    const assign = t.provider && t.model ? `${t.provider}/${t.model}` : (t.profile ? `profile:${t.profile}` : 'inherit');
    lines.push(`- [${t.id}] ${t.title} → ${assign}${(t.dependsOn || []).length ? ` (after ${t.dependsOn.join(',')})` : ''}`);
  }
  if (v.note) lines.push(v.note);
  return lines.join('\n');
}

function renderStatus(v) {
  if (!v.run) return v.plan ? 'Plan set but no run yet. Call crew_run to start.' : 'No plan and no run.';
  const r = v.run;
  const lines = [`Run ${r.runId}: ${r.status}${r.live ? ' (live)' : ' (last known)'}${r.retriedFrom ? ` (retry of ${r.retriedFrom})` : ''}`];
  for (const t of r.tasks) {
    lines.push(`- [${t.id}] ${t.title}: ${t.status} (${t.route ?? '?'}${t.routeFallback ? ', fallback' : ''})${t.consults ? ` [consults:${t.consults}]` : ''}${t.error ? ` — ${t.error}` : ''}`);
    if (t.result) lines.push(`    result: ${t.result.slice(0, 400)}${t.result.length > 400 ? ' …' : ''}`);
  }
  if (r.summary) lines.push(`Summary: ${r.summary.done} done, ${r.summary.failed} failed, ${r.summary.skipped} skipped.`);
  if (r.review) lines.push(`Review (round ${r.review.round ?? 1}, ${r.review.route ?? '?'}): ${r.review.verdict}`);
  if (r.integration) lines.push(`Integration: ${r.integration.slice(0, 400)}${r.integration.length > 400 ? ' …' : ''}`);
  if (Array.isArray(v.history) && v.history.length) {
    lines.push(`History: ${v.history.map((h) => `${h.runId}(${h.status})`).join(', ')}`);
  }
  return lines.join('\n');
}

function routeText(route) {
  if (!route) return 'lead (this session)';
  if (route === 'commander') return 'commander';
  return `${route.provider}/${route.model}`;
}

function renderCrewConfig(v) {
  const c = v.crew;
  if (!c) return JSON.stringify(v);
  const lines = [
    `Commander (总指挥): ${routeText(c.commander)}`,
    `Reviewer (审查者): ${c.reviewer ? routeText(c.reviewer) : 'none'}`,
    `Review: ${c.review?.enabled ? 'enabled' : 'disabled'}, maxRounds=${c.review?.maxRounds ?? 1}, integrate=${c.review?.integrate ? 'yes' : 'no'}`,
  ];
  return lines.join('\n');
}

function renderModelsResult(v) {
  if (v.providers) {
    if (!v.available) return 'Model management is unavailable on this host (no settings/credentials service).';
    if (!v.providers.length) return 'No configurable providers.';
    return v.providers.map((p) => `${p.provider}${p.declared ? ' (custom)' : ''}: ${(p.models || []).map((m) => m.id).join(', ') || '(no models)'}${p.baseURL ? ` @ ${p.baseURL}` : ''}`).join('\n');
  }
  if (v.models) return `Discovered ${v.models.length} model(s): ${v.models.map((m) => m.id).join(', ') || '(none)'}`;
  if (v.provider && v.modelCount !== undefined) return `Added provider "${v.provider}" with ${v.modelCount} model(s)${v.credentialStored ? ' and stored API key' : ''}. It is now usable by the crew.`;
  if (v.removed) return `Removed provider "${v.removed}"${v.credentialRemoved ? ' and its API key' : ''}.`;
  return JSON.stringify(v);
}
