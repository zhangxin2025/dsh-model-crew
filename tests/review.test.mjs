/**
 * Unit tests for the commander planning + review/repair pipeline.
 * Host subagents/llm are mocked; filesystem persistence uses real temp dirs.
 * No real agents or model calls.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrchestrator, normalizeCrewConfig } from '../lib/orchestrator.js';

const CONFIG = { stateDir: '.model-crew', executorProvider: 'spawn', maxConcurrency: 2, promptSectionOrder: 118 };
const flush = async (n = 24) => { for (let i = 0; i < n; i += 1) await new Promise((r) => setImmediate(r)); };
const done = (text) => ({ output: [{ type: 'text', text }], stopReason: 'completed' });

function tempRoot(t) {
  const dir = mkdtempSync(join(tmpdir(), 'model-crew-review-'));
  t.after(() => { try { rmSync(dir, { recursive: true, force: true }); } catch { /* ignore */ } });
  return dir;
}
function fakeAgent(cwd) {
  return { id: 'lead', session: { header: { cwd }, seq: 0, inheritedEventCount: 0, snapshotEvents: () => [] }, ctx: { systemPrompt: { section: () => () => {} }, tools: { view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} }, effect: (fn) => fn() } };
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
      const entry = { spec, resolve, result, settled: false };
      pending.push(entry);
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
function mockCtx(sub) {
  const ctx = {
    llm: { resolveCallConfig: async (cfg) => cfg, listProviders: () => [{ id: 'p1' }], listModels: async () => [{ id: 'm1' }] },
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

test('normalizeCrewConfig defaults, reviewer=commander, route pairing, round clamp', () => {
  const d = normalizeCrewConfig({});
  assert.equal(d.commander, null);
  assert.equal(d.review.enabled, false);
  assert.equal(d.review.maxRounds, 1);
  const c = normalizeCrewConfig({ commander: { provider: 'p', model: 'm' }, reviewer: 'commander', review: { enabled: true, maxRounds: 9 } });
  assert.deepEqual(c.commander, { provider: 'p', model: 'm', reasoningEffort: undefined });
  assert.equal(c.reviewer, 'commander');
  assert.equal(c.review.maxRounds, 3);
  assert.throws(() => normalizeCrewConfig({ commander: { provider: 'p' } }), /set together/);
});

test('review pass completes the run with a recorded verdict', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  orch.setCrew(agent, { reviewer: { provider: 'p1', model: 'm1' }, review: { enabled: true } });
  await orch.run(agent);
  await flush();
  sub.settle('a', done('result A'));
  await flush();
  assert.ok(sub.labels().some((l) => l.endsWith(':review-1')), 'reviewer spawned');
  sub.settle('review-1', done('looks good\nVERDICT: pass'));
  await flush();
  const st = orch.status(agent);
  assert.equal(st.run.status, 'completed');
  assert.equal(st.run.review.verdict, 'pass');
  assert.equal(st.run.tasks[0].status, 'done');
  orch.dispose();
});

test('needs_revision triggers a bounded repair then re-review', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  orch.setCrew(agent, { reviewer: { provider: 'p1', model: 'm1' }, review: { enabled: true, maxRounds: 2 } });
  await orch.run(agent);
  await flush();
  sub.settle('a', done('first attempt'));
  await flush();
  sub.settle('review-1', done('fix the format\nVERDICT: needs_revision'));
  await flush();
  // task reset to pending then re-spawned (second activation for :a)
  const aCalls = sub.calls.filter((c) => c.label.endsWith(':a'));
  assert.equal(aCalls.length, 2, 'executor re-run for repair');
  assert.ok(aCalls[1].prompt[0].text.includes('fix the format'), 'repair guidance injected');
  sub.settle('a', done('second attempt'));
  await flush();
  sub.settle('review-2', done('VERDICT: pass'));
  await flush();
  const st = orch.status(agent);
  assert.equal(st.run.status, 'completed');
  assert.equal(st.run.round, 2);
  assert.equal(st.run.review.verdict, 'pass');
  orch.dispose();
});

test('reject escalates instead of auto-repairing', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  orch.setCrew(agent, { reviewer: { provider: 'p1', model: 'm1' }, review: { enabled: true, maxRounds: 3 } });
  await orch.run(agent);
  await flush();
  sub.settle('a', done('x'));
  await flush();
  sub.settle('review-1', done('fundamentally wrong\nVERDICT: reject'));
  await flush();
  const st = orch.status(agent);
  assert.equal(st.run.status, 'escalated');
  assert.equal(st.run.review.verdict, 'reject');
  assert.equal(sub.calls.filter((c) => c.label.endsWith(':a')).length, 1, 'no auto repair on reject');
  orch.dispose();
});

test('review disabled => no reviewer spawned', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  orch.setPlan(agent, { goal: 'g', tasks: [{ id: 'a', title: 'A' }] });
  await orch.run(agent);
  await flush();
  sub.settle('a', done('x'));
  await flush();
  const st = orch.status(agent);
  assert.equal(st.run.status, 'completed');
  assert.equal(st.run.review, null);
  assert.ok(!sub.labels().some((l) => l.includes(':review-')));
  orch.dispose();
});

test('autoPlan spawns commander planner, reads its plan, then runs + reviews', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const sub = mockSubagents();
  const { ctx } = mockCtx(sub);
  const orch = createOrchestrator({ ctx, config: CONFIG });
  // Commander will "write" this plan via crew_plan during its turn.
  mkdirSync(join(root, '.model-crew'), { recursive: true });
  writeFileSync(join(root, '.model-crew', 'plan.json'), JSON.stringify({ goal: 'commander goal', tasks: [{ id: 'b', title: 'B' }] }), 'utf8');
  orch.setCrew(agent, { commander: { provider: 'p1', model: 'm1' }, reviewer: 'commander', review: { enabled: true, integrate: true } });
  const res = await orch.run(agent, { autoPlan: true, goal: 'ignored' });
  assert.equal(res.phase, 'planning');
  await flush();
  assert.ok(sub.labels().some((l) => l.endsWith(':commander-plan')));
  sub.settle('commander-plan', done('plan written'));
  await flush(48);
  assert.ok(sub.labels().some((l) => l.endsWith(':b')), 'executor from commander plan spawned');
  sub.settle('b', done('B result'));
  await flush();
  sub.settle('review-1', done('VERDICT: pass'));
  await flush();
  assert.ok(sub.labels().some((l) => l.endsWith(':integrate')), 'commander integration spawned');
  sub.settle('integrate', done('final integration'));
  await flush();
  const st = orch.status(agent);
  assert.equal(st.run.status, 'completed');
  assert.equal(st.run.goal, 'commander goal');
  assert.equal(st.run.integration, 'final integration');
  orch.dispose();
});
