/**
 * Tests for run history, retryFailed and the retry/fallback interactions.
 * Host services are mocked (no real agents/models); filesystem is real temp.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrchestrator } from '../lib/orchestrator.js';

const CONFIG = { stateDir: '.model-crew', executorProvider: 'spawn', maxConcurrency: 2, promptSectionOrder: 118 };
const flush = async (n = 20) => { for (let i = 0; i < n; i += 1) await new Promise((r) => setImmediate(r)); };

function tempRoot(t) {
  const dir = mkdtempSync(join(tmpdir(), 'model-crew-retry-'));
  t.after(() => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ } });
  return dir;
}

function fakeAgent(cwd) {
  return {
    id: 'lead',
    session: { header: { cwd }, seq: 0, inheritedEventCount: 0, snapshotEvents: () => [] },
    ctx: { systemPrompt: { section: () => () => {} }, tools: { view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} }, effect: (fn) => fn() },
  };
}

function mockSubagents() {
  const calls = [];
  const pending = [];
  const service = {
    getProvider: (n) => (n === 'spawn' ? { prepareContinuable() {} } : undefined),
    startActivation: async (spec) => {
      const index = calls.length;
      calls.push(spec);
      let resolve;
      const result = new Promise((res) => { resolve = res; });
      const childId = `child-${index}`;
      const name = `agent-${index + 1}`;
      pending.push({ spec, childId, name, resolve });
      return { childId, name, result, dispose() {} };
    },
  };
  /** Resolve the NEWEST unsettled activation for a task id (retries share suffixes). */
  const settle = (taskId, result) => {
    const matches = pending.filter((p) => p.spec.label.endsWith(`:${taskId}`));
    assert.ok(matches.length > 0, `no activation for task ${taskId}`);
    matches[matches.length - 1].resolve(result);
  };
  return { service, calls, pending, settle };
}

function mockCtx(sub) {
  return {
    llm: {
      resolveCallConfig: async (cfg) => { if (cfg.model === 'bad') throw new Error('unknown model'); return cfg; },
      listProviders: () => [], listModels: async () => [],
    },
    subagents: sub.service,
    tools: { register: () => () => {}, view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} },
    systemPrompt: { section: () => () => {} },
    agents: { get: () => undefined, list: () => [] },
    get: () => undefined,
    on: () => () => {},
    effect: (fn) => fn(),
  };
}

const done = (text) => ({ output: [{ type: 'text', text }], stopReason: 'completed' });
const boom = { output: [{ type: 'text', text: 'x' }], stopReason: 'error', summary: 'crashed' };

test('completed runs are appended to history.json, newest first, capped', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const ctx = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: { ...CONFIG, runHistoryLimit: 2 } });
  for (let n = 0; n < 3; n += 1) {
    orch.setPlan(agent, { goal: `g${n}`, tasks: [{ id: 'a', title: 'A' }] });
    await orch.run(agent);
    await flush();
    sub.settle('a', done(`result ${n}`));
    await flush();
  }
  const st = orch.status(agent);
  assert.equal(st.history.length, 2); // capped at runHistoryLimit
  assert.equal(st.history[0].goal, 'g2'); // newest first
  assert.equal(st.history[0].status, 'completed');
  assert.deepEqual(st.history[0].summary, { done: 1, failed: 0, skipped: 0 });
  assert.equal(st.history[0].taskCount, 1);
  assert.equal(st.history[1].goal, 'g1');
  const raw = JSON.parse(readFileSync(join(root, CONFIG.stateDir, 'history.json'), 'utf8'));
  assert.equal(raw.length, 2);
  orch.dispose();
});

test('stopped runs also land in history', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const ctx = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a' }] });
  await orch.run(agent);
  await flush();
  orch.stop(agent);
  const st = orch.status(agent);
  assert.equal(st.history.length, 1);
  assert.equal(st.history[0].status, 'stopped');
  orch.dispose();
});

test('retryFailed re-runs only failed/skipped tasks and keeps done results', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const ctx = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [
    { id: 'a', title: 'A' },            // will fail
    { id: 'b', title: 'B', dependsOn: ['a'] }, // will be skipped
    { id: 'c', title: 'C' },            // will succeed
  ] });
  const first = await orch.run(agent);
  await flush();
  sub.settle('c', done('c-ok'));
  sub.settle('a', boom);
  await flush();
  let st = orch.status(agent).run;
  assert.equal(st.status, 'completed-with-errors');
  assert.equal(st.tasks.find((x) => x.id === 'a').status, 'failed');
  assert.equal(st.tasks.find((x) => x.id === 'b').status, 'skipped');
  assert.equal(st.tasks.find((x) => x.id === 'c').status, 'done');

  const retry = await orch.retryFailed(agent);
  assert.deepEqual(retry.retried.sort(), ['a', 'b']);
  assert.deepEqual(retry.kept, ['c']);
  assert.notEqual(retry.runId, first.runId);
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.retriedFrom, first.runId);
  assert.equal(st.tasks.find((x) => x.id === 'c').status, 'done'); // kept
  assert.equal(st.tasks.find((x) => x.id === 'c').result, 'c-ok');
  assert.equal(st.tasks.find((x) => x.id === 'a').status, 'running');

  sub.settle('a', done('a-ok'));
  await flush();
  assert.equal(orch.status(agent).run.tasks.find((x) => x.id === 'b').status, 'running');
  sub.settle('b', done('b-ok'));
  await flush();
  st = orch.status(agent).run;
  assert.equal(st.status, 'completed');
  assert.deepEqual(st.summary, { done: 3, failed: 0, skipped: 0 });
  assert.equal(st.tasks.find((x) => x.id === 'a').result, 'a-ok');
  const hist = orch.status(agent).history;
  assert.equal(hist.length, 2); // the failed run + the retry run
  assert.equal(hist[0].runId, retry.runId);
  orch.dispose();
});

test('retryFailed rejects while a run is active and when nothing failed', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const ctx = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a' }] });
  await orch.run(agent);
  await flush();
  await assert.rejects(async () => orch.retryFailed(agent), /in progress/);
  sub.settle('a', done('ok'));
  await flush();
  await assert.rejects(async () => orch.retryFailed(agent), /nothing|no failed/i);
  orch.dispose();
});

test('route fallback marks the task and result survives reload', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const ctx = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'bad' }] });
  await orch.run(agent);
  await flush();
  const call = sub.calls.find((s) => s.label.endsWith(':a'));
  assert.ok(call);
  assert.equal(call.agentOptions, undefined);
  sub.settle('a', done('fallback result'));
  await flush();
  const orch2 = createOrchestrator({ ctx, config: CONFIG }); // simulate reload
  const st = orch2.status(agent).run;
  assert.equal(st.status, 'completed');
  assert.equal(st.tasks[0].routeFallback, true);
  assert.equal(st.tasks[0].result, 'fallback result');
  orch.dispose();
  orch2.dispose();
});
