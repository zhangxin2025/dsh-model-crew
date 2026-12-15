/**
 * Tests for built-in plan templates: shape validity (ids/deps/profiles) and
 * the crew_plan templates/apply operations.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrchestrator } from '../lib/orchestrator.js';
import { registerCrewTools } from '../lib/tools.js';
import { planTemplates, getPlanTemplate } from '../lib/templates.js';
import { defaultProfiles } from '../lib/profiles.js';

const CONFIG = { stateDir: '.model-crew', executorProvider: 'spawn', maxConcurrency: 2, promptSectionOrder: 118 };

function tempRoot(t) {
  const dir = mkdtempSync(join(tmpdir(), 'model-crew-tpl-'));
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

function mockCtx() {
  const registered = [];
  return {
    ctx: {
      llm: { resolveCallConfig: async (c) => c, listProviders: () => [], listModels: async () => [] },
      subagents: { getProvider: () => undefined, startActivation: async () => { throw new Error('not used'); } },
      tools: { register: (d) => { registered.push(d); return () => {}; }, view: () => ({ restrictableNames: new Set() }), restrict: () => () => {} },
      systemPrompt: { section: () => () => {} },
      agents: { get: () => undefined, list: () => [] },
      get: () => undefined,
      on: () => () => {},
      effect: (fn) => fn(),
    },
    registered,
  };
}

test('templates are well-formed and reference valid profiles/deps', () => {
  const templates = planTemplates();
  assert.ok(templates.length >= 5, 'at least 5 templates');
  const profileIds = new Set(defaultProfiles().map((p) => p.id));
  const ids = new Set();
  for (const tpl of templates) {
    assert.match(tpl.id, /^[a-z0-9-]+$/, 'template id is a slug');
    assert.ok(tpl.name && tpl.nameZh && tpl.description, `${tpl.id} has name/description`);
    assert.ok(tpl.tasks.length >= 2 && tpl.tasks.length <= 24, `${tpl.id} task count`);
    const taskIds = new Set();
    for (const task of tpl.tasks) {
      assert.match(task.id, /^[A-Za-z0-9_-]{1,40}$/);
      assert.ok(!taskIds.has(task.id), `duplicate task id in ${tpl.id}`);
      taskIds.add(task.id);
      assert.ok(profileIds.has(task.profile), `${tpl.id}.${task.id} profile "${task.profile}" exists in defaults`);
      for (const dep of task.dependsOn ?? []) assert.ok(taskIds.has(dep), `${tpl.id}.${task.id} dep "${dep}" declared earlier`);
    }
    ids.add(tpl.id);
  }
  assert.equal(getPlanTemplate(templates[0].id).id, templates[0].id);
  assert.equal(getPlanTemplate('nope'), null);
});

test('crew_plan op=templates lists; op=apply sets a runnable plan', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const { ctx, registered } = mockCtx();
  const orch = createOrchestrator({ ctx, config: CONFIG });
  const dispose = registerCrewTools(ctx, { orchestrator: orch, config: CONFIG });
  const defs = registered.filter((r) => r.name);
  const byName = Object.fromEntries(defs.map((d) => [d.name, d]));
  const exec = { agent };

  const list = await byName.crew_plan.execute({ op: 'templates' }, exec);
  assert.ok(Array.isArray(list.templates));
  assert.ok(list.templates.find((x) => x.id === 'bug-fix'));

  const applied = await byName.crew_plan.execute({ op: 'apply', template: 'bug-fix', goal: '修复登录超时' }, exec);
  assert.equal(applied.template, 'bug-fix');
  assert.equal(applied.plan.goal, '修复登录超时');
  assert.deepEqual(applied.plan.tasks.map((x) => x.id), ['diagnose', 'fix', 'verify']);
  assert.equal(applied.plan.tasks[1].profile, 'coder');

  const got = await byName.crew_plan.execute({ op: 'get' }, exec);
  assert.equal(got.plan.tasks.length, 3);

  await assert.rejects(() => byName.crew_plan.execute({ op: 'apply', template: 'nope' }, exec), /unknown template/);
  dispose();
  orch.dispose();
});

test('every template is valid as a plan (setPlan accepts all)', async (t) => {
  const root = tempRoot(t);
  const agent = fakeAgent(root);
  const { ctx } = mockCtx();
  const orch = createOrchestrator({ ctx, config: CONFIG });
  for (const tpl of planTemplates()) {
    const plan = orch.setPlan(agent, { goal: tpl.name, tasks: tpl.tasks });
    assert.equal(plan.tasks.length, tpl.tasks.length, `${tpl.id} accepted`);
  }
  orch.dispose();
});
