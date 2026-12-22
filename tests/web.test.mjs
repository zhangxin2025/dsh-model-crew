/**
 * Real ephemeral-HTTP tests for the Model Crew web routes: auth gating, state,
 * profile CRUD, run/stop session requirements, model discovery and body limits.
 * A tiny http.Server dispatches to the routes registered by registerCrewWeb; the
 * orchestrator uses mocked subagents/llm (no real agents or model calls).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOrchestrator } from '../lib/orchestrator.js';
import { registerCrewWeb } from '../lib/web.js';

const CONFIG = { stateDir: '.model-crew', executorProvider: 'spawn', maxConcurrency: 2, promptSectionOrder: 118 };
const PREFIX = '/plugins/dsh-model-crew';
const flush = async (n = 12) => { for (let i = 0; i < n; i += 1) await new Promise((r) => setImmediate(r)); };

function mockSubagents() {
  const calls = [];
  const service = {
    getProvider: (n) => (n === 'spawn' ? { prepareContinuable() {} } : undefined),
    startActivation: async (spec) => {
      calls.push(spec);
      const result = new Promise(() => {}); // never settles; disposed at teardown
      return { childId: `child-${calls.length}`, name: `agent-${calls.length}`, result, dispose() {} };
    },
  };
  return { service, calls };
}

async function harness(t, { workspacePath, withAgent = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'model-crew-web-'));
  t.after(() => { try { rmSync(root, { recursive: true, force: true }); } catch { /* ignore */ } });
  const ws = workspacePath ?? root;
  const sub = mockSubagents();
  const agents = new Map();
  const agent = { id: 's1', session: { header: { cwd: ws, parentSession: undefined }, seq: 0, inheritedEventCount: 0, snapshotEvents: () => [] }, ctx: {} };
  if (withAgent) agents.set('s1', agent);
  const routes = new Map();
  const rawServer = { register: (route) => { routes.set(route.path, route); return () => routes.delete(route.path); } };
  const registry = { list: () => [{ path: ws }] };
  const state = { auth: 'ok' };
  const connection = { requestRejection: () => (state.auth === 'ok' ? undefined : 401) };
  const services = { webServer: rawServer, workspaceRegistry: registry, connection };
  const ctx = {
    llm: {
      resolveCallConfig: async (cfg) => cfg,
      listProviders: () => [{ id: 'p1' }],
      listModels: async () => [{ id: 'm1', label: 'M1' }],
    },
    subagents: sub.service,
    get: (k) => services[k],
    agents: { get: (id) => agents.get(id) },
    on: () => () => {},
  };
  const orchestrator = createOrchestrator({ ctx, config: CONFIG });
  const disposeWeb = registerCrewWeb(ctx, { orchestrator, config: CONFIG });
  const server = createServer((req, res) => {
    const pathname = new URL(req.url, 'http://x').pathname;
    const route = routes.get(pathname);
    if (!route) { res.writeHead(404, { 'content-type': 'text/plain' }); res.end('not found'); return; }
    Promise.resolve(route.handler(req, res)).catch(() => { if (!res.headersSent) res.writeHead(500); res.end(); });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;
  t.after(() => { try { disposeWeb(); } catch { /* ignore */ } orchestrator.dispose(); server.close(); });
  return { base, root, ws, orchestrator, agent, sub, state, agents };
}

const getJson = async (url) => { const r = await fetch(url); return { status: r.status, body: await r.json() }; };
const postJson = async (url, obj) => {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(obj) });
  return { status: r.status, body: await r.json() };
};

test('DSH >= 0.2.2-rc.2: connection without requestRejection relies on WebServer admission (routes serve)', async (t) => {
  const h = await harness(t);
  // Register a second ctx with the new-shaped connection surface (requestRejection removed).
  const routes = new Map();
  const { createOrchestrator } = await import('../lib/orchestrator.js');
  const { registerCrewWeb } = await import('../lib/web.js');
  const sub = mockSubagents();
  const agents = new Map([[h.agent.id, h.agent]]);
  const rawServer = { register: (route) => { routes.set(route.path, route); return () => routes.delete(route.path); } };
  const registry = { list: () => [{ path: h.ws }] };
  const ctx = {
    llm: {
      resolveCallConfig: async (cfg) => cfg,
      listProviders: () => [{ id: 'p1' }],
      listModels: async () => [{ id: 'm1', label: 'M1' }],
    },
    subagents: sub.service,
    get: (k) => (k === 'webServer' ? rawServer : k === 'workspaceRegistry' ? registry : k === 'connection' ? {} : undefined),
    agents: { get: (id) => agents.get(id) },
    on: () => () => {},
  };
  const orchestrator = createOrchestrator({ ctx, config: CONFIG });
  const disposeWeb = registerCrewWeb(ctx, { orchestrator, config: CONFIG });
  const server = createServer((req, res) => {
    const pathname = new URL(req.url, 'http://x').pathname;
    const route = routes.get(pathname);
    if (!route) { res.writeHead(404); res.end('not found'); return; }
    Promise.resolve(route.handler(req, res)).catch(() => { if (!res.headersSent) res.writeHead(500); res.end(); });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  t.after(() => { try { disposeWeb(); } catch { /* ignore */ } orchestrator.dispose(); server.close(); });
  // A connection with no requestRejection must NOT reject: admission is handled by the WebServer.
  const ok = await getJson(`${base}${PREFIX}/state?session=s1`);
  assert.equal(ok.status, 200);
  assert.ok(ok.body.profiles.length >= 5);
});

test('GET /state returns seeded profiles and workspace; auth gate rejects 401', async (t) => {
  const h = await harness(t);
  const ok = await getJson(`${h.base}${PREFIX}/state?session=s1`);
  assert.equal(ok.status, 200);
  assert.ok(ok.body.profiles.length >= 5);
  assert.equal(ok.body.workspace, h.ws);
  assert.equal(ok.body.plan, null);
  h.state.auth = 'bad';
  const denied = await getJson(`${h.base}${PREFIX}/state?session=s1`);
  assert.equal(denied.status, 401);
  assert.equal(denied.body.error, 'unauthorized');
});

test('POST /profile upserts and removes via HTTP roundtrip', async (t) => {
  const h = await harness(t);
  const saved = await postJson(`${h.base}${PREFIX}/profile`, { sessionId: 's1', profile: { name: 'Translator', strengths: ['翻译'], provider: 'p1', model: 'm1' } });
  assert.equal(saved.status, 200);
  assert.equal(saved.body.profile.id, 'translator');
  const state = await getJson(`${h.base}${PREFIX}/state?session=s1`);
  assert.ok(state.body.profiles.find((p) => p.id === 'translator'));
  const removed = await postJson(`${h.base}${PREFIX}/profile`, { sessionId: 's1', op: 'remove', id: 'translator' });
  assert.equal(removed.status, 200);
  const missing = await postJson(`${h.base}${PREFIX}/profile`, { sessionId: 's1', op: 'remove', id: 'translator' });
  assert.equal(missing.status, 404);
});

test('POST /run requires a live agent; starts a plan when present', async (t) => {
  const h = await harness(t);
  const noAgent = await postJson(`${h.base}${PREFIX}/run`, { sessionId: 'ghost' });
  assert.equal(noAgent.status, 400);
  h.orchestrator.setPlan(h.agent, { goal: 'g', tasks: [{ id: 'a', provider: 'p1', model: 'm1' }] });
  const started = await postJson(`${h.base}${PREFIX}/run`, { sessionId: 's1' });
  assert.equal(started.status, 200);
  assert.ok(started.body.runId);
  await flush();
  assert.equal(h.sub.calls.length, 1);
  const stopped = await postJson(`${h.base}${PREFIX}/stop`, { sessionId: 's1' });
  assert.equal(stopped.status, 200);
  assert.equal(stopped.body.stopped, true);
});

test('GET /models lists provider routes', async (t) => {
  const h = await harness(t);
  const models = await getJson(`${h.base}${PREFIX}/models`);
  assert.equal(models.status, 200);
  assert.ok(models.body.providers.find((p) => p.provider === 'p1'));
});

test('body limits: oversized 413, invalid JSON 400, wrong method 405', async (t) => {
  const h = await harness(t);
  const big = await fetch(`${h.base}${PREFIX}/profile`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId: 's1', pad: 'x'.repeat(300_000) }) });
  assert.equal(big.status, 413);
  const bad = await fetch(`${h.base}${PREFIX}/profile`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{ not json' });
  assert.equal(bad.status, 400);
  const wrongMethod = await fetch(`${h.base}${PREFIX}/profile`, { method: 'GET' });
  assert.equal(wrongMethod.status, 405);
});

test('GET /state without a session falls back to the first registered workspace', async (t) => {
  const h = await harness(t, { withAgent: false });
  const ok = await getJson(`${h.base}${PREFIX}/state`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.workspace, h.ws);
  assert.ok(ok.body.profiles.length >= 5);
});

test('GET /templates lists five ready-made plans', async (t) => {
  const h = await harness(t, { withAgent: false });
  const list = await getJson(`${h.base}${PREFIX}/templates`);
  assert.equal(list.status, 200);
  assert.equal(list.body.templates.length, 5);
  assert.ok(list.body.templates.every((tp) => tp.id && tp.nameZh && tp.tasks.length >= 3));
});

test('POST /plan applies a template and accepts raw tasks; rejects unknown template and missing agent', async (t) => {
  const h = await harness(t);
  const applied = await postJson(`${h.base}${PREFIX}/plan`, { sessionId: 's1', goal: 'review the diff', template: 'code-review' });
  assert.equal(applied.status, 200);
  assert.equal(applied.body.template, 'code-review');
  assert.equal(applied.body.plan.tasks.length, 4);
  assert.equal(applied.body.plan.goal, 'review the diff');

  const raw = await postJson(`${h.base}${PREFIX}/plan`, { sessionId: 's1', goal: 'g2', tasks: [{ id: 'x' }, { id: 'y' }] });
  assert.equal(raw.status, 200);
  assert.equal(raw.body.plan.tasks.length, 2);

  const unknown = await postJson(`${h.base}${PREFIX}/plan`, { sessionId: 's1', template: 'nope' });
  assert.equal(unknown.status, 400);
  const noAgent = await postJson(`${h.base}${PREFIX}/plan`, { sessionId: 'ghost', goal: 'g' });
  assert.equal(noAgent.status, 400);
});
