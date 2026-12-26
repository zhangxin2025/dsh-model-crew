/**
 * Crew orchestrator: plan state + parallel executor scheduling + commander/review.
 *
 * The planner (lead agent, or a designated commander model) sets a plan, then
 * runs it. Ready tasks (dependencies satisfied) are spawned as subagents on
 * their assigned model routes, up to a concurrency cap. Completion is
 * event-driven. When all executors settle, an optional review stage spawns a
 * reviewer (the commander or a designated model) to judge the results, with a
 * bounded repair-and-re-review loop. Results are captured durably so crew_status
 * can report them even after the planner's turn ends.
 */
import { statePath, readJson, writeJsonAtomic, ensureDir, newId, clampText } from './util.js';
import { loadProfiles, getProfile } from './profiles.js';
import { executorTaskPrompt, executorSection, commanderPlanPrompt, reviewerPrompt, commanderIntegratePrompt, consultPrompt } from './prompt.js';

const LABEL_PREFIX = 'model-crew:';
const MAX_RESULT_CHARS = 20000;
const MAX_REVIEW_ROUNDS = 3;
const MAX_CONSULTS_CAP = 3;
const HISTORY_CAP = 10;

export function stateRootOf(agent, config) {
  const cwd = agent?.session?.header?.cwd ?? process.cwd();
  return statePath(cwd, config.stateDir);
}

/** Read the creation label from an agent's own subagent/descriptor event. */
function readDescriptorLabel(agent) {
  const session = agent?.session;
  if (!session) return undefined;
  try {
    if (typeof session.snapshotEvents === 'function' && typeof session.seq === 'number') {
      const start = session.inheritedEventCount ?? 0;
      for (let from = start; from < session.seq; from += 256) {
        const events = session.snapshotEvents(from, Math.min(from + 256, session.seq));
        for (const e of events) if (e.type === 'subagent/descriptor') return e.data?.label;
      }
    }
  } catch { /* descriptor not readable yet */ }
  return undefined;
}

const DEFAULT_CREW = { commander: null, reviewer: null, review: { enabled: false, maxRounds: 1, integrate: false } };

function normalizeRoute(input) {
  if (input === null || input === undefined || input === '') return null;
  if (typeof input !== 'object') throw new Error('route must be an object {provider,model} or null');
  const provider = String(input.provider ?? '').trim();
  const model = String(input.model ?? '').trim();
  if ((provider === '') !== (model === '')) throw new Error('provider and model must be set together');
  if (!provider) return null;
  return { provider, model, reasoningEffort: String(input.reasoningEffort ?? '').trim() || undefined };
}

export function normalizeCrewConfig(input) {
  const src = input && typeof input === 'object' ? input : {};
  const commander = normalizeRoute(src.commander);
  let reviewer;
  if (src.reviewer === 'commander') reviewer = 'commander';
  else reviewer = normalizeRoute(src.reviewer);
  const reviewSrc = src.review && typeof src.review === 'object' ? src.review : {};
  const maxRounds = Math.max(1, Math.min(MAX_REVIEW_ROUNDS, Number(reviewSrc.maxRounds ?? 1) || 1));
  return {
    commander,
    reviewer,
    review: { enabled: Boolean(reviewSrc.enabled), maxRounds, integrate: Boolean(reviewSrc.integrate) },
  };
}

export function createOrchestrator({ ctx, config }) {
  const runs = new Map();            // stateRoot -> live run object
  const executorsByLabel = new Map(); // label -> { profile, task, goal }
  const attached = new WeakSet();
  const retryTimers = new Set();
  const retryCounts = new WeakMap();
  let disposed = false;
  const maxConsults = Math.max(1, Math.min(MAX_CONSULTS_CAP, Number(config.maxConsults ?? 2) || 2));

  function planFile(root) { return statePath(root, 'plan.json'); }
  function runFile(root) { return statePath(root, 'run.json'); }
  function crewFile(root) { return statePath(root, 'crew.json'); }
  function historyFile(root) { return statePath(root, 'history.json'); }

  function readPlan(root) { return readJson(planFile(root)); }
  function readRun(root) { return readJson(runFile(root)); }
  function readCrew(root) {
    const raw = readJson(crewFile(root));
    return raw ? normalizeCrewConfig(raw) : { ...DEFAULT_CREW, review: { ...DEFAULT_CREW.review } };
  }
  function writeCrew(root, cfg) { writeJsonAtomic(crewFile(root), normalizeCrewConfig(cfg)); return readCrew(root); }

  /** Persist only durable plain data — never the live parent Agent or AbortController. */
  function persistRun(root, run) {
    const { parent, controller, ...durable } = run;
    writeJsonAtomic(runFile(root), durable);
  }

  function historyLimit() {
    const n = Number(config.runHistoryLimit ?? HISTORY_CAP);
    return Number.isFinite(n) && n > 0 ? Math.min(100, Math.floor(n)) : HISTORY_CAP;
  }

  /** Append a finished run to history.json (capped), newest first. */
  function appendHistory(root, run) {
    const { parent, controller, tasks, repairGuidance, ...durable } = run;
    const entries = Array.isArray(readJson(historyFile(root))) ? readJson(historyFile(root)) : [];
    entries.unshift({
      runId: durable.runId, status: durable.status, goal: durable.goal,
      startedAt: durable.startedAt, finishedAt: durable.finishedAt,
      summary: durable.summary, escalated: Boolean(durable.escalated),
      reviewVerdict: durable.review?.verdict, taskCount: Array.isArray(tasks) ? tasks.length : 0,
    });
    writeJsonAtomic(historyFile(root), entries.slice(0, historyLimit()));
  }

  function normalizeTask(input, index) {
    if (input === null || typeof input !== 'object') throw new Error(`task[${index}] must be an object`);
    const id = String(input.id ?? '').trim() || `task-${index + 1}`;
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw new Error(`task[${index}] id must be 1-40 letters/digits/_/-`);
    const profile = String(input.profile ?? '').trim();
    const provider = String(input.provider ?? '').trim();
    const model = String(input.model ?? '').trim();
    if ((provider === '') !== (model === '')) throw new Error(`task "${id}": provider and model must be set together`);
    const dependsOn = Array.isArray(input.dependsOn) ? input.dependsOn.map(String) : [];
    const skills = Array.isArray(input.skills) ? input.skills.map(String).filter(Boolean) : [];
    return {
      id,
      title: String(input.title ?? id).trim() || id,
      instructions: String(input.instructions ?? '').trim(),
      deliverable: String(input.deliverable ?? '').trim(),
      profile, provider, model,
      reasoningEffort: String(input.reasoningEffort ?? '').trim(),
      dependsOn, skills,
    };
  }

  function validateTasks(tasks) {
    if (!Array.isArray(tasks) || tasks.length === 0) throw new Error('plan requires a non-empty tasks array');
    if (tasks.length > 24) throw new Error('plan supports at most 24 tasks');
    const normalized = tasks.map(normalizeTask);
    const ids = new Set();
    for (const t of normalized) {
      if (ids.has(t.id)) throw new Error(`duplicate task id "${t.id}"`);
      ids.add(t.id);
    }
    for (const t of normalized) {
      for (const dep of t.dependsOn) {
        if (!ids.has(dep)) throw new Error(`task "${t.id}" depends on unknown task "${dep}"`);
        if (dep === t.id) throw new Error(`task "${t.id}" cannot depend on itself`);
      }
    }
    const byId = new Map(normalized.map((t) => [t.id, t]));
    const state = new Map();
    const visit = (id, stack) => {
      if (state.get(id) === 'done') return;
      if (state.get(id) === 'open') throw new Error(`dependency cycle involving "${id}"`);
      state.set(id, 'open');
      for (const dep of byId.get(id).dependsOn) visit(dep, [...stack, id]);
      state.set(id, 'done');
    };
    for (const t of normalized) visit(t.id, []);
    return normalized;
  }

  function setPlan(agent, { goal, tasks }) {
    const root = stateRootOf(agent, config);
    const normalized = validateTasks(tasks);
    const live = runs.get(root);
    if (live && (live.status === 'running' || live.status === 'reviewing')) throw new Error('a run is in progress; stop it before replacing the plan');
    const plan = { goal: String(goal ?? '').trim(), tasks: normalized, updatedAt: new Date().toISOString() };
    writeJsonAtomic(planFile(root), plan);
    return plan;
  }

  function resolveRoute(task, profile) {
    if (task.provider && task.model) {
      return { provider: task.provider, model: task.model, reasoningEffort: task.reasoningEffort || undefined };
    }
    if (profile && profile.provider && profile.model) {
      return { provider: profile.provider, model: profile.model, reasoningEffort: profile.reasoningEffort || undefined };
    }
    return null; // inherit the planner's current route
  }

  /** Resolve the reviewer route: 'commander' → commander route (or lead), object → itself, null → none. */
  function reviewerRoute(crew) {
    if (!crew.review.enabled || !crew.reviewer) return undefined; // review disabled
    if (crew.reviewer === 'commander') return crew.commander ?? null; // null = inherit lead
    return crew.reviewer;
  }

  function depsSatisfied(run, task) {
    return task.dependsOn.every((dep) => run.tasks.find((t) => t.id === dep)?.status === 'done');
  }
  function depsBroken(run, task) {
    return task.dependsOn.some((dep) => {
      const s = run.tasks.find((t) => t.id === dep)?.status;
      return s === 'failed' || s === 'skipped';
    });
  }

  /** Fail a task durably; returns false so callers can decide whether to fall back. */
  function failTask(root, run, task, label, message) {
    executorsByLabel.delete(label);
    task.status = 'failed';
    task.error = String(message ?? 'unknown error');
    persistRun(root, run);
    return false;
  }

  /**
   * Preflight a route with resolveCallConfig. Some providers/models reject an
   * explicit reasoningEffort ("does not support reasoning effort medium").
   * If the effort override is the only problem, retry without it and return
   * the effort-less route plus a visible notice instead of failing the task.
   * If the route is invalid without the effort too, rethrow the original error
   * so existing fallback/error reporting still applies.
   */
  async function preflightRoute(route, signal) {
    if (!route) return { route: null };
    const base = { provider: route.provider, model: route.model };
    if (!route.reasoningEffort) {
      await ctx.llm.resolveCallConfig(base, signal);
      return { route };
    }
    try {
      await ctx.llm.resolveCallConfig({ ...base, reasoningEffort: route.reasoningEffort }, signal);
      return { route };
    } catch (error) {
      if (signal?.aborted) throw error;
      try {
        await ctx.llm.resolveCallConfig(base, signal);
      } catch {
        throw error;
      }
      return {
        route: base,
        effortDropped: true,
        routeNotice: `reasoningEffort "${route.reasoningEffort}" is not supported by ${route.provider}/${route.model}; using the model default instead`,
      };
    }
  }

  /** Start one executor on a route (null = inherit the planner's route). Returns true when started, 'limit' when retryable capacity limit, false when failed. */
  async function startExecutor(root, run, task, route, label, profile) {
    if (route) {
      try {
        const checked = await preflightRoute(route, run.controller.signal);
        route = checked.route;
        if (checked.effortDropped) {
          task.effortDropped = true;
          task.routeNotice = checked.routeNotice;
          persistRun(root, run);
        }
      } catch (error) {
        return failTask(root, run, task, label, `invalid model route ${route.provider}/${route.model}: ${String(error?.message ?? error)}`);
      }
    }
    let activation;
    try {
      activation = await ctx.subagents.startActivation({
        provider: config.executorProvider,
        label,
        prompt: [{ type: 'text', text: executorTaskPrompt({ profile, task, goal: run.goal, guidance: run.repairGuidance, maxConsults }) }],
        parent: run.parent,
        signal: run.controller.signal,
        delivery: 'parent',
        cwd: run.parent.session.header.cwd,
        ...(route ? { agentOptions: { provider: route.provider, model: route.model, ...(route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {}) } } : {}),
      });
    } catch (error) {
      const code = error?.code ?? '';
      if (code === 'ACTIVATION_LIMIT_REACHED') {
        task.status = 'pending'; task.startedAt = undefined; task.route = undefined;
        persistRun(root, run);
        return 'limit';
      }
      return failTask(root, run, task, label, String(error?.message ?? error));
    }
    task.childId = activation.childId;
    task.agentName = activation.name;
    persistRun(root, run);
    activation.result.then((result) => {
      const text = (result?.output ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
      const ok = result?.stopReason === 'completed';
      const detail = !ok && result?.summary ? `: ${clampText(String(result.summary), 600)}` : '';
      finishTask(root, run, task, ok ? 'done' : 'failed', clampText(text, MAX_RESULT_CHARS), ok ? undefined : `stopReason=${result?.stopReason ?? 'unknown'}${detail}`);
    }).catch((error) => {
      finishTask(root, run, task, 'failed', '', String(error?.message ?? error));
    });
    return true;
  }

  async function spawnTask(root, run, task) {
    let profile;
    try {
      profile = task.profile ? getProfile(root, task.profile) : undefined;
    } catch (error) {
      failTask(root, run, task, `${LABEL_PREFIX}${run.runId}:${task.id}`, `cannot read profiles: ${String(error?.message ?? error)}`);
      dispatch(root, run); return;
    }
    if (task.profile && !profile) {
      failTask(root, run, task, `${LABEL_PREFIX}${run.runId}:${task.id}`, `unknown profile "${task.profile}"`);
      dispatch(root, run); return;
    }
    const route = resolveRoute(task, profile);
    const label = `${LABEL_PREFIX}${run.runId}:${task.id}`;
    task.status = 'running';
    task.startedAt = new Date().toISOString();
    task.route = route ? `${route.provider}/${route.model}` : 'inherit-planner';
    executorsByLabel.set(label, { profile, task, goal: run.goal });
    persistRun(root, run);
    const started = await startExecutor(root, run, task, route, label, profile);
    if (started === false && route && config.fallbackOnError !== false && !task.routeFallback) {
      // Route-level failure: fall back to the planner's route once, visibly flagged.
      task.routeFallback = true;
      task.route = 'inherit-planner (fallback)';
      task.status = 'running';
      task.startedAt = new Date().toISOString();
      executorsByLabel.set(label, { profile, task, goal: run.goal });
      persistRun(root, run);
      const retry = await startExecutor(root, run, task, null, label, profile);
      if (retry !== true) dispatch(root, run);
      return;
    }
    if (started !== true) dispatch(root, run);
  }

  function finishTask(root, run, task, status, result, error) {
    if (task.status !== 'running') return;
    task.status = status;
    task.result = result;
    task.error = error;
    task.finishedAt = new Date().toISOString();
    persistRun(root, run);
    dispatch(root, run);
  }

  function dispatch(root, run) {
    if (disposed || run.status !== 'running') return;
    let active = run.tasks.filter((t) => t.status === 'running').length;
    for (const task of run.tasks) {
      if (active >= config.maxConcurrency) break;
      if (task.status !== 'pending') continue;
      if (depsBroken(run, task)) {
        task.status = 'skipped'; task.error = 'a dependency failed or was skipped';
        persistRun(root, run); continue;
      }
      if (!depsSatisfied(run, task)) continue;
      active++;
      spawnTask(root, run, task).catch((error) => {
        if (task.status === 'running') {
          task.status = 'failed'; task.error = String(error?.message ?? error);
          try { persistRun(root, run); } catch { /* ignore */ }
        }
        dispatch(root, run);
      });
    }
    maybeComplete(root, run);
  }

  function maybeComplete(root, run) {
    if (run.status !== 'running') return;
    const terminal = run.tasks.every((t) => ['done', 'failed', 'skipped'].includes(t.status));
    if (!terminal) return;
    const crew = readCrew(root);
    if (reviewerRoute(crew) !== undefined) {
      run.status = 'reviewing';
      run.reviewStartedAt = new Date().toISOString();
      persistRun(root, run);
      void startReview(root, run, crew).catch((error) => {
        const reviewEntry = { verdict: 'error', text: String(error?.message ?? error), reviewedAt: new Date().toISOString(), round: run.round };
        run.review = reviewEntry;
        if (!Array.isArray(run.reviews)) run.reviews = [];
        run.reviews.push(reviewEntry);
        completeRun(root, run);
      });
      return;
    }
    completeRun(root, run);
  }

  function completeRun(root, run) {
    const failed = run.tasks.filter((t) => t.status === 'failed').length;
    const skipped = run.tasks.filter((t) => t.status === 'skipped').length;
    run.status = run.escalated ? 'escalated' : (failed > 0 ? 'completed-with-errors' : 'completed');
    run.finishedAt = new Date().toISOString();
    run.summary = { done: run.tasks.filter((t) => t.status === 'done').length, failed, skipped };
    persistRun(root, run);
    appendHistory(root, run);
    runs.delete(root);
  }

  /** Spawn a role agent (commander/reviewer) on a route and await its final text. */
  async function spawnRoleAgent(root, run, role, route, prompt) {
    const label = `${LABEL_PREFIX}${run.runId}:${role}`;
    if (route) {
      const checked = await preflightRoute(route, run.controller.signal);
      route = checked.route;
      if (checked.effortDropped) {
        if (!Array.isArray(run.routeNotices)) run.routeNotices = [];
        run.routeNotices.push({ role: label, at: new Date().toISOString(), message: checked.routeNotice });
        persistRun(root, run);
      }
    }
    let activation;
    for (let attempt = 0; ; attempt++) {
      try {
        activation = await ctx.subagents.startActivation({
          provider: config.executorProvider,
          label: attempt === 0 ? label : `${label}-r${attempt}`,
          prompt: [{ type: 'text', text: prompt }],
          parent: run.parent,
          signal: run.controller.signal,
          delivery: 'parent',
          cwd: run.parent.session.header.cwd,
          ...(route ? { agentOptions: { provider: route.provider, model: route.model, ...(route.reasoningEffort ? { reasoningEffort: route.reasoningEffort } : {}) } } : {}),
        });
        break;
      } catch (error) {
        if ((error?.code ?? '') === 'ACTIVATION_LIMIT_REACHED' && attempt < 6 && !run.controller.signal.aborted) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }
        throw error;
      }
    }
    const result = await activation.result;
    const text = (result?.output ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('\n');
    return { text: clampText(text, MAX_RESULT_CHARS), ok: result?.stopReason === 'completed', stopReason: result?.stopReason ?? 'unknown' };
  }

  function parseVerdict(text) {
    const matches = [...String(text ?? '').matchAll(/VERDICT:\s*(pass|needs_revision|reject)/gi)];
    if (matches.length === 0) return 'needs_revision';
    return matches[matches.length - 1][1].toLowerCase();
  }

  async function startReview(root, run, crew) {
    if (disposed || run.controller.signal.aborted) { completeRun(root, run); return; }
    const route = reviewerRoute(crew);
    const routeLabel = route ? `${route.provider}/${route.model}` : 'inherit-planner';
    const { text, ok } = await spawnRoleAgent(root, run, `review-${run.round}`, route, reviewerPrompt({ goal: run.goal, tasks: run.tasks, round: run.round }));
    const verdict = ok ? parseVerdict(text) : 'error';
    const reviewEntry = { verdict, text, route: routeLabel, reviewedAt: new Date().toISOString(), round: run.round };
    run.review = reviewEntry;
    if (!Array.isArray(run.reviews)) run.reviews = [];
    run.reviews.push(reviewEntry);
    persistRun(root, run);
    const maxRounds = crew.review.maxRounds ?? 1;
    // A reject is a human decision: do not auto-repair, escalate for manual follow-up.
    if (verdict === 'reject') run.escalated = true;
    if (verdict === 'pass' || verdict === 'reject' || verdict === 'error' || run.round >= maxRounds || run.controller.signal.aborted) {
      await afterReview(root, run, crew);
      return;
    }
    // Bounded repair: re-run failed tasks (or all if none failed), with findings as guidance.
    run.round += 1;
    run.repairGuidance = text;
    const failed = run.tasks.filter((t) => t.status === 'failed');
    const toReset = failed.length ? failed : run.tasks.filter((t) => t.status !== 'skipped');
    for (const t of toReset) { t.status = 'pending'; t.result = ''; t.error = undefined; t.startedAt = undefined; t.finishedAt = undefined; t.route = undefined; t.routeNotice = undefined; t.effortDropped = undefined; }
    run.status = 'running';
    persistRun(root, run);
    dispatch(root, run);
  }

  async function afterReview(root, run, crew) {
    if (crew.review.integrate && !disposed && !run.controller.signal.aborted) {
      run.integrationStartedAt = new Date().toISOString();
      persistRun(root, run);
      try {
        const route = crew.commander ?? null;
        const { text } = await spawnRoleAgent(root, run, 'integrate', route, commanderIntegratePrompt({ goal: run.goal, tasks: run.tasks, review: run.review }));
        run.integration = text;
      } catch { /* integration is best-effort */ }
      run.integrationFinishedAt = new Date().toISOString();
      persistRun(root, run);
    }
    completeRun(root, run);
  }

  async function planPhase(root, run, crew) {
    run.planStartedAt = new Date().toISOString();
    run.plannedBy = crew.commander ?? null;
    persistRun(root, run);
    try {
      const profiles = loadProfiles(root);
      let routes = '';
      try {
        const models = await availableModels();
        routes = models.providers.map((p) => `- ${p.provider}: ${(p.models || []).map((m) => m.id).join(', ')}`).join('\n');
      } catch { /* routes optional */ }
      await spawnRoleAgent(root, run, 'commander-plan', crew.commander, commanderPlanPrompt({ goal: run.goal, profiles, routes }));
      const plan = readPlan(root);
      if (!plan || !Array.isArray(plan.tasks) || plan.tasks.length === 0) {
        run.status = 'failed'; run.error = 'commander did not write a plan (crew_plan)'; run.planFinishedAt = new Date().toISOString(); run.finishedAt = new Date().toISOString();
        persistRun(root, run); runs.delete(root); return;
      }
      run.planFinishedAt = new Date().toISOString();
      run.goal = plan.goal || run.goal;
      run.tasks = plan.tasks.map((t, i) => ({ ...normalizeTask(t, i), status: 'pending', result: '', error: undefined }));
      run.status = 'running';
      persistRun(root, run);
      dispatch(root, run);
    } catch (error) {
      run.status = 'failed'; run.error = `commander planning failed: ${String(error?.message ?? error)}`; run.planFinishedAt = new Date().toISOString(); run.finishedAt = new Date().toISOString();
      persistRun(root, run); runs.delete(root);
    }
  }

  async function run(agent, { autoPlan = false, goal } = {}) {
    const root = stateRootOf(agent, config);
    const crew = readCrew(root);
    const plan = readPlan(root);
    const existing = runs.get(root);
    if (existing && ['running', 'reviewing', 'planning'].includes(existing.status)) throw new Error('a run is already in progress');
    if (typeof ctx.subagents?.startActivation !== 'function') throw new Error('subagents service does not support managed activations on this host');
    if (!ctx.subagents.getProvider(config.executorProvider)) throw new Error(`executor provider "${config.executorProvider}" is not available`);
    const useCommanderPlan = Boolean(autoPlan && crew.commander);
    if (!useCommanderPlan && (!plan || !Array.isArray(plan.tasks) || plan.tasks.length === 0)) throw new Error('no plan set; use crew_plan first (or enable a commander and pass autoPlan)');
    const runObj = {
      runId: newId('run'),
      status: useCommanderPlan ? 'planning' : 'running',
      goal: String(goal ?? plan?.goal ?? '').trim(),
      parent: agent,
      controller: new AbortController(),
      startedAt: new Date().toISOString(),
      round: 1,
      plannedBy: useCommanderPlan ? crew.commander : null,
      planStartedAt: useCommanderPlan ? new Date().toISOString() : undefined,
      planFinishedAt: undefined,
      reviews: [],
      reviewStartedAt: undefined,
      review: null,
      integration: undefined,
      integrationStartedAt: undefined,
      integrationFinishedAt: undefined,
      repairGuidance: undefined,
      crew: { commander: crew.commander, reviewer: crew.reviewer, review: crew.review },
      tasks: useCommanderPlan ? [] : plan.tasks.map((t) => ({ ...t, status: 'pending', result: '', error: undefined })),
    };
    runs.set(root, runObj);
    persistRun(root, runObj);
    if (useCommanderPlan) {
      void planPhase(root, runObj, crew);
    } else {
      dispatch(root, runObj);
    }
    return {
      runId: runObj.runId,
      phase: runObj.status,
      started: runObj.tasks.filter((t) => t.status === 'running').map((t) => t.id),
      total: runObj.tasks.length,
      note: useCommanderPlan
        ? 'Commander is planning in the background; executors then run in parallel and a reviewer judges the results. Use crew_status to follow progress.'
        : 'Executors run in parallel in the background. Completion notices will wake you; use crew_status to collect results.',
    };
  }

  function status(agent) {
    const root = stateRootOf(agent, config);
    const plan = readPlan(root);
    const crew = readCrew(root);
    const live = runs.get(root);
    const run = live ?? readRun(root);
    const historyEntries = Array.isArray(readJson(historyFile(root))) ? readJson(historyFile(root)) : [];
    return {
      plan: plan ?? null,
      crew,
      history: historyEntries.slice(0, historyLimit()),
      run: run ? {
        runId: run.runId, status: run.status, goal: run.goal,
        startedAt: run.startedAt, finishedAt: run.finishedAt, summary: run.summary,
        crew: run.crew ?? null,
        round: run.round ?? 1, review: run.review ?? null, reviews: Array.isArray(run.reviews) ? run.reviews : (run.review ? [run.review] : []),
        reviewStartedAt: run.reviewStartedAt,
        plannedBy: run.plannedBy ?? null, planStartedAt: run.planStartedAt, planFinishedAt: run.planFinishedAt,
        integration: run.integration, integrationStartedAt: run.integrationStartedAt, integrationFinishedAt: run.integrationFinishedAt,
        error: run.error, live: Boolean(live), retriedFrom: run.retriedFrom,
        routeNotices: Array.isArray(run.routeNotices) ? run.routeNotices : [],
        tasks: run.tasks.map((t) => ({
          id: t.id, title: t.title, status: t.status, route: t.route,
          profile: t.profile, dependsOn: t.dependsOn,
          instructions: t.instructions, deliverable: t.deliverable, skills: t.skills ?? [],
          result: t.result, error: t.error,
          consults: t.consults ?? 0, consultLog: t.consultLog ?? [],
          routeFallback: Boolean(t.routeFallback), routeNotice: t.routeNotice, effortDropped: Boolean(t.effortDropped),
          startedAt: t.startedAt, finishedAt: t.finishedAt,
        })),
      } : null,
    };
  }

  function stop(agent) {
    const root = stateRootOf(agent, config);
    const live = runs.get(root);
    if (!live || !['running', 'reviewing', 'planning'].includes(live.status)) return { stopped: false, note: 'no running crew' };
    live.controller.abort();
    for (const t of live.tasks) {
      if (t.status === 'running' || t.status === 'pending') {
        t.status = 'skipped'; t.error = 'stopped by planner'; t.finishedAt = new Date().toISOString();
      }
    }
    live.status = 'stopped';
    live.finishedAt = new Date().toISOString();
    persistRun(root, live);
    appendHistory(root, live);
    runs.delete(root);
    return { stopped: true, runId: live.runId };
  }

  /** Read run history (newest first), compact entries. */
  function history(agent) {
    const root = stateRootOf(agent, config);
    const entries = Array.isArray(readJson(historyFile(root))) ? readJson(historyFile(root)) : [];
    return entries.slice(0, historyLimit());
  }

  /**
   * Retry the failed (and dependency-skipped) tasks of the last run as a NEW
   * run: done tasks keep their results, failed/skipped tasks are reset, the
   * optional review stage re-runs on completion. Requires the caller (lead
   * agent) as the new parent.
   */
  function retryFailed(agent) {
    const root = stateRootOf(agent, config);
    const live = runs.get(root);
    if (live && ['running', 'reviewing', 'planning'].includes(live.status)) throw new Error('a run is in progress; wait for it to finish first');
    const prev = readRun(root);
    if (!prev || !Array.isArray(prev.tasks)) throw new Error('no previous run to retry');
    const retried = prev.tasks.filter((t) => t.status === 'failed' || t.status === 'skipped');
    if (retried.length === 0) throw new Error('the previous run has no failed or skipped tasks to retry');
    const retryIds = new Set(retried.map((t) => t.id));
    const crew = readCrew(root);
    const runObj = {
      runId: newId('run'),
      status: 'running',
      goal: String(prev.goal ?? '').trim(),
      parent: agent,
      controller: new AbortController(),
      startedAt: new Date().toISOString(),
      round: 1,
      plannedBy: prev.plannedBy ?? null,
      reviews: [],
      reviewStartedAt: undefined,
      review: null,
      integration: undefined,
      integrationStartedAt: undefined,
      integrationFinishedAt: undefined,
      repairGuidance: undefined,
      crew: { commander: crew.commander, reviewer: crew.reviewer, review: crew.review },
      retriedFrom: prev.runId,
      tasks: prev.tasks.map((t) => retryIds.has(t.id) || t.status !== 'done'
        ? { ...t, status: 'pending', result: '', error: undefined, startedAt: undefined, finishedAt: undefined, route: undefined, routeFallback: undefined, routeNotice: undefined, effortDropped: undefined, consults: 0, consultLog: [] }
        : { ...t }),
    };
    runs.set(root, runObj);
    persistRun(root, runObj);
    dispatch(root, runObj);
    return {
      runId: runObj.runId,
      retried: retried.map((t) => t.id),
      kept: runObj.tasks.filter((t) => t.status === 'done').map((t) => t.id),
      total: runObj.tasks.length,
      note: 'Retried tasks are running in the background; the review stage will re-run on completion if enabled.',
    };
  }

  /** Map a calling agent back to its executor task via the creation label. */
  function resolveExecutorInfo(agent) {
    const label = readDescriptorLabel(agent);
    if (!label || !label.startsWith(LABEL_PREFIX)) return undefined;
    return executorsByLabel.get(label);
  }

  /**
   * Mid-task consult: an executor reports a blocker to the commander model and
   * receives guidance, bounded to maxConsults per task. The commander is spawned
   * as a child of the lead (depth 1), so this works even though the caller is
   * itself a depth-1 executor.
   */
  async function consult(agent, { question, context } = {}) {
    const q = String(question ?? '').trim();
    if (!q) throw new Error('consult requires a non-empty question');
    const root = stateRootOf(agent, config);
    const live = runs.get(root);
    if (!live || live.status !== 'running') return { allowed: false, note: 'no active running crew; consult is only available to executors during a run' };
    const info = resolveExecutorInfo(agent);
    if (!info || !info.task) return { allowed: false, note: 'caller is not a recognized crew executor' };
    const task = info.task;
    const used = task.consults ?? 0;
    if (used >= maxConsults) return { allowed: false, remaining: 0, note: `consult limit reached (${maxConsults}); proceed with your best judgment` };
    const crew = readCrew(root);
    const route = crew.commander ?? null; // null = inherit the lead's route
    const round = used + 1;
    task.consults = round;
    const prompt = consultPrompt({ goal: live.goal, task, question: q, context: String(context ?? '').trim(), round, maxConsults });
    let guidance; let ok = false;
    try {
      const res = await spawnRoleAgent(root, live, `consult-${task.id}-${round}`, route, prompt);
      guidance = res.text; ok = res.ok;
    } catch (error) {
      task.consults = used; // refund on infra failure so a transient error does not burn a consult
      persistRun(root, live);
      return { allowed: false, note: `commander consult failed: ${String(error?.message ?? error)}` };
    }
    task.consultLog = [...(task.consultLog ?? []), { round, question: clampText(q, 2000), guidance: clampText(guidance, 4000), ok, at: new Date().toISOString() }].slice(-maxConsults);
    persistRun(root, live);
    return { allowed: true, round, remaining: maxConsults - round, ok, guidance, note: ok ? 'commander guidance returned; continue your task' : 'commander did not complete cleanly; treat guidance as best-effort' };
  }

  function scheduleRetry(agent) {
    if (disposed || attached.has(agent)) return;
    const count = retryCounts.get(agent) ?? 0;
    if (count >= 3) return;
    retryCounts.set(agent, count + 1);
    const delay = [0, 120, 360][count] ?? 360;
    const timer = setTimeout(() => { retryTimers.delete(timer); attachExecutor(agent); }, delay);
    retryTimers.add(timer);
  }

  function attachExecutor(agent) {
    if (disposed || attached.has(agent)) return;
    const label = readDescriptorLabel(agent);
    if (!label || !label.startsWith(LABEL_PREFIX)) {
      if (label === undefined && agent?.session?.header?.parentSession !== undefined) scheduleRetry(agent);
      return;
    }
    const info = executorsByLabel.get(label);
    if (!info) return;
    attached.add(agent);
    const disposers = [];
    try {
      disposers.push(agent.ctx.systemPrompt.section({
        name: 'model-crew:executor',
        order: (config.promptSectionOrder ?? 118) + 1,
        text: executorSection(info),
      }));
    } catch { /* section registration is best-effort */ }
    const deny = [...(info.profile?.denyTools ?? [])];
    if (deny.length) {
      try {
        const restrictable = agent.ctx.tools.view(agent.ctx)?.restrictableNames;
        const safe = restrictable ? deny.filter((n) => restrictable.has(n)) : [];
        if (safe.length) disposers.push(agent.ctx.tools.restrict({ deny: safe }));
      } catch { /* hard restriction unavailable; prompt guidance still applies */ }
    }
    try {
      agent.ctx.effect(() => () => {
        for (const d of disposers) { try { d(); } catch { /* ignore */ } }
        attached.delete(agent);
      }, 'model-crew: executor lifetime');
    } catch {
      for (const d of disposers) { try { d(); } catch { /* ignore */ } }
      attached.delete(agent);
    }
  }

  async function availableModels() {
    const providers = [];
    let list = [];
    try { list = ctx.llm.listProviders(); } catch { return { providers }; }
    for (const p of list) {
      const id = p.id ?? p.provider ?? String(p);
      const entry = { provider: id, models: [] };
      try {
        const models = await ctx.llm.listModels(id);
        entry.models = models.map((m) => {
          const modelId = m.id ?? m.model ?? String(m);
          const label = m.label ?? m.displayName;
          return label ? { id: modelId, label } : { id: modelId };
        });
      } catch { /* provider may not advertise models */ }
      providers.push(entry);
    }
    return { providers };
  }

  function dispose() {
    disposed = true;
    for (const timer of retryTimers) { try { clearTimeout(timer); } catch { /* ignore */ } }
    retryTimers.clear();
    for (const [root, live] of runs) {
      try { live.controller.abort(); } catch { /* ignore */ }
      live.status = 'stopped';
      try { persistRun(root, live); } catch { /* ignore */ }
    }
    runs.clear();
    executorsByLabel.clear();
  }

  return {
    setPlan, getPlan: (agent) => readPlan(stateRootOf(agent, config)),
    getCrew: (agent) => readCrew(stateRootOf(agent, config)),
    setCrew: (agent, cfg) => writeCrew(stateRootOf(agent, config), cfg),
    run, status, stop, retryFailed, history, consult, attachExecutor, isExecutor: (agent) => attached.has(agent),
    availableModels, dispose, loadProfiles: (agent) => loadProfiles(stateRootOf(agent, config)),
  };
}
