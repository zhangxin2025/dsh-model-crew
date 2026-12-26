/**
 * Unit tests for the Model Crew orchestrator, capability registry, plan
 * validation, scheduling and tools. Host services (subagents/llm/tools/agents)
 * are mocked; filesystem persistence uses real isolated temp directories.
 * No real agents are spawned and no real model calls are made.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrchestrator, stateRootOf } from '../lib/orchestrator.js';
import { loadProfiles, getProfile, upsertProfile, removeProfile, normalizeProfile, defaultProfiles } from '../lib/profiles.js';
import { registerCrewTools } from '../lib/tools.js';
import { executorTaskPrompt, plannerProtocol } from '../lib/prompt.js';

const CONFIG = { stateDir: '.model-crew', executorProvider: 'spawn', maxConcurrency: 2, promptSectionOrder: 118 };
const flush = async (n = 16) => { for (let i = 0; i < n; i += 1) await new Promise((r) => setImmediate(r)); };

function tempRoot(t) {
  const dir = mkdtempSync(join(tmpdir(), 'model-crew-test-'));
  t.after(() => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ } });
  return dir;
}

function fakeAgent(cwd, overrides = {}) {
  const ctxCalls = { sections: [], restricts: [], effects: [] };
  const agentCtx = {
    systemPrompt: { section: (s) => { ctxCalls.sections.push(s); return () => {}; } },
    tools: {
      view: () => ({ restrictableNames: new Set(['web_search', 'web_fetch', 'pwsh']) }),
      restrict: (r) => { ctxCalls.restricts.push(r); return () => {}; },
    },
    effect: (fn, label) => { const d = fn(); ctxCalls.effects.push(label); return d; },
  };
  const agent = {
    id: overrides.id ?? 'lead',
    session: {
      header: { cwd, parentSession: overrides.parentSession },
      seq: overrides.seq ?? 0,
      inheritedEventCount: overrides.inheritedEventCount ?? 0,
      snapshotEvents: overrides.snapshotEvents ?? (() => []),
    },
    ctx: agentCtx,
  };
  return { agent, ctxCalls };
}

function mockSubagents() {
  const calls = [];
  const pending = [];
  const service = {
    onStart: null,
    getProvider: (n) => (n === 'spawn' ? { prepareContinuable() {} } : undefined),
    startActivation: async (spec) => {
      const index = calls.length;
      calls.push(spec);
      if (service.onStart) service.onStart(spec, index);
      let resolve; let reject;
      const result = new Promise((res, rej) => { resolve = res; reject = rej; });
      const childId = `child-${index}`;
      const name = `agent-${index + 1}`;
      pending.push({ spec, childId, name, resolve, reject, result });
      return { childId, name, result, dispose() {} };
    },
  };
  const settle = (taskId, result) => {
    const act = pending.find((p) => p.spec.label.endsWith(`:${taskId}`));
    assert.ok(act, `no pending activation for task ${taskId}`);
    act.resolve(result);
  };
  return { service, calls, pending, settle };
}

function mockCtx(sub) {
  const registered = [];
  const services = {
    connection: { requestRejection: () => undefined },
    workspaceRegistry: { list: () => [] },
  };
  const ctx = {
    llm: {
      resolveCallConfig: async (cfg) => { if (cfg.model === 'bad-model') throw new Error('unknown model'); return cfg; },
      listProviders: () => [{ id: 'p1' }, { id: 'p2' }],
      listModels: async (p) => (p === 'p1' ? [{ id: 'm1', label: 'M1' }, { id: 'm2' }] : [{ id: 'm3' }]),
    },
    subagents: sub.service,
    tools: { register: (def) => { registered.push(def); return () => {}; }, view: () => ({ restrictableNames: new Set(['web_search']) }), restrict: () => () => {} },
    systemPrompt: { section: (s) => { registered.push({ section: s }); return () => {}; } },
    agents: { get: () => undefined, list: () => [] },
    get: (key) => services[key],
    on: () => () => {},
    effect: (fn) => fn(),
  };
  return { ctx, registered, services };
}

const done = (text) => ({ output: [{ type: 'text', text }], stopReason: 'completed' });

test('profiles seed defaults, CRUD, validation and fail-closed corruption', (t) => {
  const root = tempRoot(t);
  const seeded = loadProfiles(root);
  assert.equal(seeded.length, defaultProfiles().length);
  assert.ok(getProfile(root, 'coder'));
  assert.ok(existsSync(join(root, 'profiles.json')));
  // upsert + remove
  const p = upsertProfile(root, { name: 'Translator', strengths: ['翻译'], avoid: ['不要改代码'], provider: 'p1', model: 'm1' });
  assert.equal(p.id, 'translator');
  assert.equal(getProfile(root, 'translator').provider, 'p1');
  assert.equal(removeProfile(root, 'translator'), true);
  assert.equal(removeProfile(root, 'translator'), false);
  // provider/model must pair
  assert.throws(() => normalizeProfile({ name: 'X', provider: 'p1' }), /set together/);
  assert.throws(() => normalizeProfile({ name: '' }), /non-empty id/);
  // corrupt registry fails closed
  writeFileSync(join(root, 'profiles.json'), '{ not json', 'utf8');
  assert.throws(() => loadProfiles(root), /corrupt profiles/);
});

test('plan validation rejects bad ids, deps, cycles, oversize and pairing', (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const { ctx } = mockCtx(mockSubagents());
  const orch = createOrchestrator({ ctx, config: CONFIG });
  const base = { goal: 'g', tasks: [{ id: 'a', title: 'A' }] };
  assert.ok(orch.setPlan(agent, base));
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [] }), /non-empty/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a' }, { id: 'a' }] }), /duplicate/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', dependsOn: ['zz'] }] }), /unknown task/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', dependsOn: ['a'] }] }), /itself/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', dependsOn: ['b'] }, { id: 'b', dependsOn: ['a'] }] }), /cycle/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1' }] }), /set together/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: Array.from({ length: 25 }, (_, i) => ({ id: `t${i}` })) }), /at most 24/);
  assert.throws(() => orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'bad id!' }] }), /1-40/);
  orch.dispose();
});

test('parallel scheduling respects concurrency cap and dependency ordering', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'build', tasks: [
    { id: 'a', title: 'A', provider: 'p1', model: 'm1' },
    { id: 'b', title: 'B', provider: 'p2', model: 'm3' },
    { id: 'c', title: 'C', dependsOn: ['a', 'b'] },
  ] });
  const started = await orch.run(agent);
  await flush();
  assert.deepEqual(started.started.sort(), ['a', 'b']);
  let st = orch.status(agent).run;
  assert.equal(st.tasks.find((x) => x.id === 'a').status, 'running');
  assert.equal(st.tasks.find((x) => x.id === 'b').status, 'running');
  assert.equal(st.tasks.find((x) => x.id === 'c').status, 'pending');
  assert.equal(sub.calls.length, 2); // c not spawned yet (cap + deps)

  sub.settle('a', done('A result'));
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.tasks.find((x) => x.id === 'a').status, 'done');
  assert.equal(st.tasks.find((x) => x.id === 'a').result, 'A result');
  assert.equal(st.tasks.find((x) => x.id === 'c').status, 'pending'); // b still running

  sub.settle('b', done('B result'));
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.tasks.find((x) => x.id === 'c').status, 'running'); // now ready

  sub.settle('c', done('C result'));
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.status, 'completed');
  assert.deepEqual(st.summary, { done: 3, failed: 0, skipped: 0 });
  orch.dispose();
});

test('each task spawns on its assigned route; unbound task inherits planner', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  upsertProfile(join(root, CONFIG.stateDir), { id: 'rev', name: 'Reviewer', provider: 'p2', model: 'm3', reasoningEffort: 'high' });
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: { ...CONFIG, maxConcurrency: 3 } });
  orch.setPlan(agent, { goal: 'g', tasks: [
    { id: 'a', provider: 'p1', model: 'm1' },
    { id: 'b', profile: 'rev' },
    { id: 'c' },
  ] });
  await orch.run(agent);
  await flush();
  const byTask = Object.fromEntries(sub.calls.map((s) => [s.label.split(':').pop(), s]));
  assert.deepEqual(byTask.a.agentOptions, { provider: 'p1', model: 'm1' });
  assert.deepEqual(byTask.b.agentOptions, { provider: 'p2', model: 'm3', reasoningEffort: 'high' });
  assert.equal(byTask.c.agentOptions, undefined); // inherit planner route
  assert.equal(byTask.a.provider, 'spawn');
  assert.equal(byTask.a.delivery, 'parent');
  assert.ok(byTask.a.prompt[0].text.includes('执行器'));
  for (const id of ['a', 'b', 'c']) sub.settle(id, done('ok'));
  await flush();
  orch.dispose();
});

test('a failed dependency skips downstream tasks and reports errors', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [
    { id: 'a', provider: 'p1', model: 'm1' },
    { id: 'b', dependsOn: ['a'] },
  ] });
  await orch.run(agent);
  await flush();
  sub.settle('a', { output: [{ type: 'text', text: 'boom' }], stopReason: 'error' });
  await flush();
  const st = orch.status(agent).run;
  assert.equal(st.tasks.find((x) => x.id === 'a').status, 'failed');
  assert.equal(st.tasks.find((x) => x.id === 'b').status, 'skipped');
  assert.equal(st.status, 'completed-with-errors');
  assert.deepEqual(st.summary, { done: 0, failed: 1, skipped: 1 });
  assert.equal(sub.calls.length, 1); // b never spawned
  orch.dispose();
});

test('invalid model route falls back to the planner route once (flagged)', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'bad-model' }] });
  await orch.run(agent);
  await flush();
  const st = orch.status(agent).run;
  const a = st.tasks.find((x) => x.id === 'a');
  assert.equal(a.status, 'running');
  assert.equal(a.routeFallback, true);
  assert.equal(a.route, 'inherit-planner (fallback)');
  assert.equal(sub.calls.length, 1); // one spawn, without agentOptions (planner route)
  assert.equal(sub.calls[0].agentOptions, undefined);
  sub.settle('a', done('fell back and finished'));
  await flush();
  const st2 = orch.status(agent).run;
  assert.equal(st2.status, 'completed');
  assert.deepEqual(st2.summary, { done: 1, failed: 0, skipped: 0 });
  orch.dispose();
});

test('invalid model route fails fast when fallbackOnError is disabled', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: { ...CONFIG, fallbackOnError: false } });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'bad-model' }] });
  await orch.run(agent);
  await flush();
  const st = orch.status(agent).run;
  const a = st.tasks.find((x) => x.id === 'a');
  assert.equal(a.status, 'failed');
  assert.match(a.error, /invalid model route/);
  assert.equal(a.routeFallback, false);
  assert.equal(sub.calls.length, 0);
  assert.equal(st.status, 'completed-with-errors');
  orch.dispose();
});

test('unsupported reasoning effort is dropped with a visible notice instead of failing the task', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  ctx.llm.resolveCallConfig = async (cfg) => {
    if (cfg.model === 'bad-model') throw new Error('unknown model');
    if (cfg.provider === 'aicoder-gemini' && cfg.model === 'gemini-4-neon' && cfg.reasoningEffort) {
      throw new Error(`provider "aicoder-gemini" model "gemini-4-neon" does not support reasoning effort "${cfg.reasoningEffort}"`);
    }
    return cfg;
  };
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'aicoder-gemini', model: 'gemini-4-neon', reasoningEffort: 'medium' }] });
  await orch.run(agent);
  await flush();
  let st = orch.status(agent).run;
  const a = st.tasks.find((x) => x.id === 'a');
  assert.equal(a.status, 'running');
  assert.equal(a.routeFallback, false);
  assert.equal(a.effortDropped, true);
  assert.match(a.routeNotice, /not supported/);
  assert.equal(sub.calls.length, 1); // ran on the assigned route, not fallback
  assert.deepEqual(sub.calls[0].agentOptions, { provider: 'aicoder-gemini', model: 'gemini-4-neon' });
  sub.settle('a', done('ok'));
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.status, 'completed');
  assert.deepEqual(st.summary, { done: 1, failed: 0, skipped: 0 });
  orch.dispose();
});

test('unsupported reasoning effort on a review/commander route is dropped with a run notice', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  ctx.llm.resolveCallConfig = async (cfg) => {
    if (cfg.provider === 'aicoder-gemini' && cfg.model === 'gemini-4-neon' && cfg.reasoningEffort) {
      throw new Error(`provider "aicoder-gemini" model "gemini-4-neon" does not support reasoning effort "${cfg.reasoningEffort}"`);
    }
    return cfg;
  };
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setCrew(agent, {
    reviewer: { provider: 'aicoder-gemini', model: 'gemini-4-neon', reasoningEffort: 'medium' },
    review: { enabled: true, maxRounds: 1, integrate: false },
  });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'm1' }] });
  await orch.run(agent);
  await flush();
  sub.settle('a', done('ok'));
  await flush();
  const reviewCall = sub.calls.find((c) => c.label.endsWith(':review-1'));
  assert.ok(reviewCall, 'review role was spawned');
  assert.deepEqual(reviewCall.agentOptions, { provider: 'aicoder-gemini', model: 'gemini-4-neon' });
  let st = orch.status(agent).run;
  assert.equal(st.status, 'reviewing');
  assert.equal(st.routeNotices.length, 1);
  assert.match(st.routeNotices[0].message, /not supported/);
  assert.match(st.routeNotices[0].role, /review-1$/);
  sub.settle('review-1', done('VERDICT: pass'));
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.status, 'completed');
  orch.dispose();
});

test('stop aborts in-flight executors and marks unfinished tasks skipped', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'm1' }, { id: 'b', provider: 'p1', model: 'm2' }] });
  await orch.run(agent);
  await flush();
  const res = orch.stop(agent);
  assert.equal(res.stopped, true);
  const st = orch.status(agent).run;
  assert.equal(st.status, 'stopped');
  assert.ok(st.tasks.every((x) => x.status === 'skipped'));
  assert.equal(orch.stop(agent).stopped, false); // no running crew
  orch.dispose();
});

test('run.json persists only durable data (no live parent/controller) and reloads', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'm1' }] });
  await orch.run(agent);
  await flush();
  const raw = JSON.parse(readFileSync(join(root, CONFIG.stateDir, 'run.json'), 'utf8'));
  assert.equal('parent' in raw, false);
  assert.equal('controller' in raw, false);
  assert.ok(Array.isArray(raw.tasks));
  assert.equal(raw.status, 'running');
  sub.settle('a', done('persisted'));
  await flush();
  // A fresh orchestrator (simulating reload) reads the last-known run from disk.
  const orch2 = createOrchestrator({ ctx, config: CONFIG });
  const st = orch2.status(agent).run;
  assert.equal(st.status, 'completed');
  assert.equal(st.live, false);
  assert.equal(st.tasks.find((x) => x.id === 'a').result, 'persisted');
  orch.dispose(); orch2.dispose();
});

test('ACTIVATION_LIMIT_REACHED reverts to pending and retries on next dispatch', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  sub.service.onStart = (spec, index) => {
    if (spec.label.endsWith(':b') && index === 1) { const e = new Error('limit'); e.code = 'ACTIVATION_LIMIT_REACHED'; throw e; }
  };
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: { ...CONFIG, maxConcurrency: 1 } });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'm1' }, { id: 'b', provider: 'p1', model: 'm2' }] });
  await orch.run(agent);
  await flush();
  assert.equal(orch.status(agent).run.tasks.find((x) => x.id === 'a').status, 'running');
  sub.settle('a', done('a'));
  await flush();
  // b's first attempt hit the limit, then retried and is now running.
  const st = orch.status(agent).run;
  assert.equal(st.tasks.find((x) => x.id === 'b').status, 'running');
  sub.settle('b', done('b'));
  await flush();
  assert.equal(orch.status(agent).run.status, 'completed');
  orch.dispose();
});

test('attachExecutor adds per-agent section and hard-denies profile tools', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  upsertProfile(join(root, CONFIG.stateDir), { id: 'safe', name: 'Safe', denyTools: ['web_search', 'not_restrictable'] });
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', profile: 'safe' }] });
  await orch.run(agent);
  await flush();
  const runId = orch.status(agent).run.runId;
  const label = `model-crew:${runId}:a`;
  const { agent: exec, ctxCalls } = fakeAgent(root, {
    id: 'child-0', parentSession: 'lead', seq: 1, inheritedEventCount: 0,
    snapshotEvents: () => [{ type: 'subagent/descriptor', data: { label, mode: 'continuable' } }],
  });
  orch.attachExecutor(exec);
  assert.equal(orch.isExecutor(exec), true);
  assert.equal(ctxCalls.sections.length, 1);
  assert.equal(ctxCalls.sections[0].name, 'model-crew:executor');
  assert.equal(ctxCalls.restricts.length, 1);
  assert.deepEqual(ctxCalls.restricts[0].deny, ['web_search']); // not_restrictable filtered out
  sub.settle('a', done('ok'));
  await flush();
  orch.dispose();
});

test('crew tools register and execute against a calling agent', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx, registered } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  const dispose = registerCrewTools(ctx, { orchestrator: orch, config: CONFIG });
  const defs = registered.filter((r) => r.name);
  const names = defs.map((d) => d.name).sort();
  assert.deepEqual(names, ['crew_config', 'crew_consult', 'crew_models', 'crew_plan', 'crew_profiles', 'crew_run', 'crew_status', 'crew_stop']);
  const byName = Object.fromEntries(defs.map((d) => [d.name, d]));
  const exec = { agent };
  const profiles = await byName.crew_profiles.execute({ op: 'list' }, exec);
  assert.ok(profiles.profiles.length >= 5);
  const models = await byName.crew_profiles.execute({ op: 'models' }, exec);
  assert.ok(models.providers.find((p) => p.provider === 'p1'));
  await byName.crew_plan.execute({ op: 'set', goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'm1' }] }, exec);
  const runRes = await byName.crew_run.execute({}, exec);
  assert.ok(runRes.runId);
  await flush();
  sub.settle('a', done('tool result'));
  await flush();
  const status = await byName.crew_status.execute({}, exec);
  assert.equal(status.run.status, 'completed');
  assert.equal(status.run.tasks[0].result, 'tool result');
  await assert.rejects(() => byName.crew_run.execute({}, {}), /calling agent/);
  dispose();
  orch.dispose();
});

test('executor prompt carries role avoid/skills; planner protocol lists profiles', () => {
  const profile = { id: 'rev', name: 'Reviewer', strengths: ['审查'], avoid: ['不要重写实现'], reference: '以证据为准', skills: ['code-review'] };
  const task = { id: 'a', title: 'Review', instructions: '审查代码', deliverable: '报告', skills: [] };
  const text = executorTaskPrompt({ profile, task, goal: 'ship' });
  assert.match(text, /不要重写实现/);
  assert.match(text, /code-review/);
  assert.match(text, /skill 工具/);
  assert.match(text, /ship/);
  const protocol = plannerProtocol([profile]);
  assert.match(protocol, /crew_plan/);
  assert.match(protocol, /rev/);
  assert.match(protocol, /禁止/);
});

test('tool structured output is lossless JSON (no undefined); models omit absent label', async (t) => {
  const root = tempRoot(t);
  const { agent } = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx, registered } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  const dispose = registerCrewTools(ctx, { orchestrator: orch, config: CONFIG });
  const byName = Object.fromEntries(registered.filter((r) => r.name).map((d) => [d.name, d]));
  const exec = { agent };
  // availableModels: m2/m3 have no label -> the key must be absent, never undefined.
  const models = await orch.availableModels();
  const p1 = models.providers.find((p) => p.provider === 'p1');
  const m2 = p1.models.find((m) => m.id === 'm2');
  assert.deepEqual(m2, { id: 'm2' });
  assert.ok(!('label' in m2));
  // Every tool output must round-trip through JSON without undefined (host lossless check).
  const isLossless = (v) => { const s = JSON.stringify(v); return s !== undefined && JSON.stringify(JSON.parse(s)) === s; };
  const outputs = [
    await byName.crew_profiles.execute({ op: 'models' }, exec),
    await byName.crew_profiles.execute({ op: 'list' }, exec),
    await byName.crew_plan.execute({ op: 'get' }, exec),
    await byName.crew_status.execute({}, exec),
  ];
  for (const out of outputs) {
    assert.ok(isLossless(out), 'tool output must be lossless JSON');
    assert.ok(!JSON.stringify(out).includes('undefined'));
  }
  dispose();
  orch.dispose();
});
