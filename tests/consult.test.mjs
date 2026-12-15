/**
 * Unit tests for the executor -> commander mid-task consult mechanism.
 * Host subagents/llm are mocked; filesystem persistence uses real temp dirs.
 * No real agents or model calls.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrchestrator } from '../lib/orchestrator.js';

const CONFIG = { stateDir: '.model-crew', executorProvider: 'spawn', maxConcurrency: 2, maxConsults: 2, promptSectionOrder: 118 };
const flush = async (n = 24) => { for (let i = 0; i < n; i += 1) await new Promise((r) => setImmediate(r)); };
const done = (text) => ({ output: [{ type: 'text', text }], stopReason: 'completed' });

function tempRoot(t) {
  const dir = mkdtempSync(join(tmpdir(), 'model-crew-consult-'));
  t.after(() => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ } });
  return dir;
}
function fakeAgent(cwd) {
  return { id: 'lead', session: { header: { cwd }, seq: 0, inheritedEventCount: 0, snapshotEvents: () => [] }, ctx: { systemPrompt: { section: () => () => {} }, tools: { view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} }, effect: (fn) => fn() } };
}
/** A fake executor agent whose descriptor label maps it to task `suffix`. */
function fakeExecutor(cwd, label) {
  return { id: 'child-x', session: { header: { cwd, parentSession: 'lead' }, seq: 1, inheritedEventCount: 0, snapshotEvents: () => [{ type: 'subagent/descriptor', data: { label } }] }, ctx: { systemPrompt: { section: () => () => {} }, tools: { view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} }, effect: (fn) => fn() } };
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
      pending.push({ spec, resolve, result, settled: false });
      return { childId: `child-${index}`, name: `agent-${index + 1}`, result, dispose() {} };
    },
  };
  const settle = (suffix, result) => {
    const matches = pending.filter((p) => p.spec.label.endsWith(`:${suffix}`) && !p.settled);
    const act = matches[matches.length - 1];
    assert.ok(act, `no pending activation for ${suffix}`);
    act.settled = true;
    act.resolve(result);
  };
  const labels = () => calls.map((c) => c.label);
  return { service, calls, pending, settle, labels };
}
function mockCtx(sub, llmOverride) {
  const ctx = {
    llm: { resolveCallConfig: async (cfg) => cfg, listProviders: () => [{ id: 'p1' }], listModels: async () => [{ id: 'm1' }], ...llmOverride },
    subagents: sub.service,
    tools: { register: () => () => {}, view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} },
    systemPrompt: { section: () => () => {} },
    agents: { get: () => undefined, list: () => [] },
    get: () => undefined,
    on: () => () => {},
    effect: (fn) => fn(),
  };
  return { ctx };
}

test('consult returns commander guidance, bounded to maxConsults, recorded in status', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  orch.setCrew(agent, { commander: { provider: 'p1', model: 'm1' } });
  const runRes = await orch.run(agent);
  await flush();
  const exec = fakeExecutor(root, `model-crew:${runRes.runId}:a`);

  const p1 = orch.consult(exec, { question: 'how to proceed?', context: 'tried X' });
  await flush();
  const consultCall = sub.calls.find((c) => c.label.endsWith(':consult-a-1'));
  assert.ok(consultCall, 'consult commander spawned');
  assert.equal(consultCall.agentOptions.provider, 'p1', 'consult uses commander route');
  assert.match(consultCall.prompt[0].text, /how to proceed\?/);
  assert.match(consultCall.prompt[0].text, /总指挥/);
  sub.settle('consult-a-1', done('do X then Y'));
  const r1 = await p1;
  assert.equal(r1.allowed, true);
  assert.equal(r1.round, 1);
  assert.equal(r1.remaining, 1);
  assert.match(r1.guidance, /do X then Y/);

  const p2 = orch.consult(exec, { question: 'still stuck' });
  await flush();
  sub.settle('consult-a-2', done('try Z'));
  const r2 = await p2;
  assert.equal(r2.round, 2);
  assert.equal(r2.remaining, 0);

  const r3 = await orch.consult(exec, { question: 'again' });
  assert.equal(r3.allowed, false, 'third consult refused');
  assert.equal(r3.remaining, 0);
  assert.ok(!sub.labels().some((l) => l.endsWith(':consult-a-3')), 'no third consult spawn');

  const st = orch.status(agent);
  assert.equal(st.run.tasks[0].consults, 2);
  assert.equal(st.run.tasks[0].consultLog.length, 2);
  assert.equal(st.run.tasks[0].consultLog[0].round, 1);

  sub.settle('a', done('final'));
  await flush();
  assert.equal(orch.status(agent).run.status, 'completed');
  orch.dispose();
});

test('consult respects a maxConsults=1 configuration', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: { ...CONFIG, maxConsults: 1 } });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  const runRes = await orch.run(agent);
  await flush();
  const exec = fakeExecutor(root, `model-crew:${runRes.runId}:a`);
  const p1 = orch.consult(exec, { question: 'q' });
  await flush();
  sub.settle('consult-a-1', done('guidance'));
  assert.equal((await p1).remaining, 0);
  const r2 = await orch.consult(exec, { question: 'q2' });
  assert.equal(r2.allowed, false);
  sub.settle('a', done('x'));
  await flush();
  orch.dispose();
});

test('consult refused when no active run', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  const exec = fakeExecutor(root, 'model-crew:none:a');
  const r = await orch.consult(exec, { question: 'q' });
  assert.equal(r.allowed, false);
  assert.match(r.note, /no active running crew/);
  orch.dispose();
});

test('consult refused for a non-executor caller', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  await orch.run(agent);
  await flush();
  const r = await orch.consult(agent, { question: 'q' }); // lead has no executor descriptor
  assert.equal(r.allowed, false);
  assert.match(r.note, /not a recognized crew executor/);
  sub.settle('a', done('x'));
  await flush();
  orch.dispose();
});

test('consult requires a non-empty question', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  await assert.rejects(() => orch.consult(agent, { question: '  ' }), /non-empty question/);
  orch.dispose();
});

test('consult infra failure refunds the consult attempt', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  // resolveCallConfig rejects the commander route -> spawnRoleAgent throws.
  const { ctx } = mockCtx(sub, { resolveCallConfig: async (cfg) => { if (cfg.provider === 'bad') throw new Error('invalid route'); return cfg; } });
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  orch.setCrew(agent, { commander: { provider: 'bad', model: 'm' } });
  const runRes = await orch.run(agent);
  await flush();
  const exec = fakeExecutor(root, `model-crew:${runRes.runId}:a`);
  const r = await orch.consult(exec, { question: 'q' });
  assert.equal(r.allowed, false);
  assert.match(r.note, /commander consult failed/);
  assert.equal(orch.status(agent).run.tasks[0].consults, 0, 'attempt refunded on infra failure');
  sub.settle('a', done('x'));
  await flush();
  orch.dispose();
});