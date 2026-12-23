// Tests for the shared crew-view derivation, the model-call theater and rich call UI in the sidebar panel.
// The browser panel is plain JS (not an ES module); evaluate it in a VM with a mock module loader
// and exercise the pure helpers/components exported through __test without any DOM or React render.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const file = fileURLToPath(new URL('../client.js', import.meta.url));
const source = readFileSync(file, 'utf8');

function loadClient() {
  let loaded = null;
  const sandbox = {
    window: { __ModuleLoader__: { load(mod) { loaded = mod; } }, localStorage: { getItem() { return null; } } },
    console, setTimeout, clearTimeout, setInterval, clearInterval, Date, Math, JSON,
  };
  vm.runInNewContext(source, sandbox, { filename: 'client.js' });
  assert.ok(loaded, 'module loader captured the client module');
  assert.equal(loaded.id, 'dsh-model-crew');
  const ReactStub = {
    createElement() { return null; }, Fragment: 'fragment', useState(v) { return [typeof v === 'function' ? v() : v, () => {}]; },
    useEffect() {}, useRef(v) { return { current: v }; }, useCallback(fn) { return fn; }, useSyncExternalStore() { return null; },
  };
  const mod = loaded.factory((name) => { if (name === 'react') return ReactStub; throw new Error('unexpected require ' + name); });
  assert.ok(mod && mod.__test && typeof mod.__test.buildCrewView === 'function');
  return mod.__test;
}

const crew = {
  commander: { provider: 'deepseek-official', model: 'deepseek-v4-pro' },
  reviewer: 'commander',
  review: { enabled: true, maxRounds: 2, integrate: true },
};
const iso = (offset) => new Date(Date.now() + offset).toISOString();

test('client exposes pure helpers and does not mount any conversation-page dock slot', () => {
  const T = loadClient();
  for (const name of ['buildCrewView', 'formatDuration', 'elapsedText', 'routeTextOf', 'reviewerRouteOf', 'routeForTask']) {
    assert.equal(typeof T[name], 'function', name + ' is exported');
  }
  assert.doesNotMatch(source, /ctx\.slots\.inject\('conversation\.input\.dock'/);
  assert.doesNotMatch(source, /model-crew-live/);
  assert.match(source, /ctx\.slots\.inject\('sidebar\.panellist'/);
  assert.match(source, /ctx\.slots\.inject\('main'/);
  assert.equal(T.formatDuration(0), '0s');
  assert.equal(T.formatDuration(59000), '59s');
  assert.equal(T.formatDuration(61000), '1:01');
  assert.equal(T.formatDuration(3661500), '1:01:01');
  assert.equal(T.formatDuration(-1), '');
  assert.equal(T.reviewerRouteOf(crew), 'deepseek-official/deepseek-v4-pro');
  assert.equal(T.reviewerRouteOf({ commander: crew.commander, reviewer: { provider: 'p', model: 'm' }, review: { enabled: true } }), 'p/m');
  assert.equal(T.reviewerRouteOf({ commander: crew.commander, reviewer: 'commander', review: { enabled: false } }), null);
});

test('empty state has no activity and no model calls', () => {
  const T = loadClient();
  const v = T.buildCrewView({ plan: null, run: null, profiles: [], crew: {} }, Date.now());
  assert.equal(v.hasActivity, false);
  assert.equal(v.pct, null);
  assert.equal(v.calls.length, 0);
  assert.equal(v.totalTasks, 0);
  assert.equal(v.stages.length, 4);
  assert.equal(v.stages[0].state, 'pending');
});

test('commander auto-planning shows the commander model call running', () => {
  const T = loadClient();
  const started = iso(-5000);
  const run = { runId: 'run_p', status: 'planning', goal: 'make a plan', startedAt: started, crew, tasks: [], reviews: [] };
  const v = T.buildCrewView({ profiles: [], crew, run, plan: null }, Date.now());
  assert.equal(v.running, true);
  assert.equal(v.stages[0].state, 'running');
  const planCall = v.calls.find(c => c.kind === 'plan');
  assert.ok(planCall);
  assert.equal(planCall.status, 'running');
  assert.equal(planCall.title, 'Break down the goal');
  assert.match(planCall.routeText, /deepseek-official\/deepseek-v4-pro/);
  assert.equal(v.pct, null);
});

test('completed run derives plan → executors → review → integration calls and a done meter', () => {
  const T = loadClient();
  const run = {
    runId: 'run_done', status: 'completed', goal: 'ship the feature', startedAt: iso(-90000), finishedAt: iso(-1000),
    round: 1,
    crew,
    plannedBy: crew.commander, planStartedAt: iso(-90000), planFinishedAt: iso(-85000),
    reviews: [{ verdict: 'pass', round: 1, route: 'deepseek-official/deepseek-v4-pro', reviewedAt: iso(-2000), text: 'VERDICT: pass\nLooks good' }],
    review: { verdict: 'pass', round: 1, route: 'deepseek-official/deepseek-v4-pro', reviewedAt: iso(-2000), text: 'VERDICT: pass\nLooks good' },
    integration: 'final answer', integrationStartedAt: iso(-1900), integrationFinishedAt: iso(-1000),
    tasks: [
      { id: 'a', title: 'Research', status: 'done', route: 'qianwen-token-plan/qwen4-max', result: 'facts', startedAt: iso(-80000), finishedAt: iso(-60000), instructions: 'do research', deliverable: 'notes', skills: ['dsh-doc'], consults: 1, consultLog: [{ at: iso(-70000), ok: true, question: 'q?', guidance: 'g!', round: 1 }] },
      { id: 'b', title: 'Write', status: 'done', route: 'deepseek-official/deepseek-v4-flash', result: 'draft', startedAt: iso(-59000), finishedAt: iso(-5000) },
    ],
  };
  const v = T.buildCrewView({ profiles: [], crew, run }, Date.now());
  assert.equal(v.pct, 100);
  assert.equal(v.counts.done, 2);
  assert.equal(v.barStatus, 'done');
  assert.equal(v.running, false);
  assert.equal(v.stages.find(s => s.id === 'plan').state, 'done');
  assert.equal(v.stages.find(s => s.id === 'execute').state, 'done');
  assert.equal(v.stages.find(s => s.id === 'review').state, 'done');
  assert.equal(v.stages.find(s => s.id === 'integrate').state, 'done');
  const kinds = Array.from(v.calls.map(c => c.kind));
  assert.deepEqual(kinds, ['plan', 'task', 'consult', 'task', 'review', 'integrate']);
  assert.equal(v.calls[1].routeText, 'qianwen-token-plan/qwen4-max');
  assert.equal(v.calls[2].guidance, 'g!');
  assert.equal(v.lastReview.verdict, 'pass');
  assert.equal(v.reviewActive, true);
  assert.equal(v.integrateActive, true);
  assert.equal(v.canRetry, false);
  assert.equal(v.callCount, 6);
  // Ordered command layers: commander (L1) → executor squad (L2) → review (L3) → delivery (L4).
  assert.deepEqual(Array.from(v.layers, l => l.id), ['plan', 'execute', 'review', 'integrate']);
  assert.deepEqual(Array.from(v.layers, l => l.order), [1, 2, 3, 4]);
  assert.deepEqual(Array.from(v.layers, l => l.state), ['done', 'done', 'done', 'done']);
  assert.deepEqual(Array.from(v.layers, l => l.labelKey), ['layerCommander', 'layerExecute', 'layerReview', 'layerIntegrate']);
  assert.deepEqual(Array.from(v.layers, l => l.handoffKey), ['handoffDispatch', 'handoffSubmit', 'handoffFinal', null]);
  assert.equal(v.layers[0].calls.length, 1);
  assert.equal(v.layers[0].calls[0].kind, 'plan');
  assert.equal(v.layers[1].calls.length, 2);
  assert.ok(v.layers[1].calls.every(c => c.kind === 'task'));
  assert.equal(v.layers[2].calls.length, 1);
  assert.equal(v.layers[2].calls[0].kind, 'review');
  assert.equal(v.layers[3].calls.length, 1);
  assert.equal(v.layers[3].calls[0].kind, 'integrate');
  const taskA = v.calls.find(c => c.kind === 'task' && c.taskId === 'a');
  assert.equal(taskA.consultCalls.length, 1);
  assert.equal(taskA.consultCalls[0].kind, 'consult');
  assert.equal(taskA.consultCalls[0].guidance, 'g!');
  assert.equal(v.layers[1].placeholderKey, null);
});

test('layers follow the fixed framework order with placeholders before calls arrive', () => {
  const T = loadClient();
  const empty = T.buildCrewView({ plan: null, run: null, profiles: [], crew: {} }, Date.now());
  assert.deepEqual(Array.from(empty.layers, l => l.id), ['plan', 'execute', 'review', 'integrate']);
  assert.deepEqual(Array.from(empty.layers, l => l.order), [1, 2, 3, 4]);
  assert.ok(empty.layers.every(l => l.calls.length === 0 && l.placeholderKey && l.hintKey));
  // Planning shows the commander call in L1, with the other layers still waiting below.
  const planning = T.buildCrewView({ profiles: [], crew, run: { runId: 'run_p', status: 'planning', goal: 'g', startedAt: iso(-1000), crew, tasks: [], reviews: [] } }, Date.now());
  assert.equal(planning.layers[0].id, 'plan');
  assert.equal(planning.layers[0].calls.length, 1);
  assert.equal(planning.layers[0].placeholderKey, null);
  assert.equal(planning.layers[1].placeholderKey, 'layerExecuteWaiting');
  assert.equal(planning.layers[2].placeholderKey, 'layerReviewWaiting');
  assert.equal(planning.layers[3].placeholderKey, 'layerIntegrateWaiting');
});

test('reviewing status does not duplicate a review already recorded for the current round', () => {
  const T = loadClient();
  const base = {
    profiles: [], crew,
    run: {
      runId: 'run_r', status: 'reviewing', goal: 'g', startedAt: iso(-9000), round: 1, crew, reviews: [],
      reviewStartedAt: iso(-3000), tasks: [{ id: 'a', title: 'A', status: 'done', route: 'p/m', startedAt: iso(-8000), finishedAt: iso(-4000) }],
    },
  };
  const before = T.buildCrewView(base, Date.now());
  assert.equal(before.calls.filter(c => c.kind === 'review').length, 1);
  assert.equal(before.calls.find(c => c.kind === 'review').status, 'running');
  assert.equal(before.barStatus, 'running');
  const afterRun = {
    ...base.run,
    reviews: [{ verdict: 'pass', round: 1, route: 'deepseek-official/deepseek-v4-pro', reviewedAt: iso(-100), text: 'ok' }],
    review: { verdict: 'pass', round: 1, route: 'deepseek-official/deepseek-v4-pro', reviewedAt: iso(-100), text: 'ok' },
  };
  const after = T.buildCrewView({ ...base, run: afterRun }, Date.now());
  const revCalls = after.calls.filter(c => c.kind === 'review');
  assert.equal(revCalls.length, 1);
  assert.equal(revCalls[0].status, 'done');
  assert.equal(revCalls[0].verdict, 'pass');
});

test('completed-with-errors exposes retry and failed call details', () => {
  const T = loadClient();
  const run = {
    runId: 'run_e', status: 'completed-with-errors', goal: 'g', startedAt: iso(-5000), finishedAt: iso(-1000), round: 1, crew: { ...crew, review: { enabled: false } }, reviews: [], tasks: [
      { id: 'a', title: 'A', status: 'done', route: 'p/m', result: 'ok', startedAt: iso(-5000), finishedAt: iso(-3000) },
      { id: 'b', title: 'B', status: 'failed', route: 'p/m', error: 'boom', startedAt: iso(-2900), finishedAt: iso(-1000) },
      { id: 'c', title: 'C', status: 'skipped', route: 'p/m', error: 'dependency failed' },
    ],
  };
  const v = T.buildCrewView({ profiles: [], crew, run }, Date.now());
  assert.equal(v.runStatus, 'completed-with-errors');
  assert.equal(v.barStatus, 'failed');
  assert.equal(v.running, false);
  assert.equal(v.canRetry, true);
  assert.equal(v.pct, 100);
  const failedCall = v.calls.find(c => c.taskId === 'b');
  assert.equal(failedCall.status, 'failed');
  assert.equal(failedCall.error, 'boom');
  assert.equal(v.stages.find(s => s.id === 'execute').state, 'failed');
});

test('commander-as-reviewer uses the commander persona; a designated reviewer stays separate', () => {
  const T = loadClient();
  const commander = { provider: 'aicoder-gpt', model: 'gpt-6.3-astra' };
  const base = {
    runId: 'run_rev', status: 'completed', goal: 'ship', startedAt: iso(-9000), finishedAt: iso(-500),
    round: 1, tasks: [{ id: 'a', title: 'A', status: 'done', route: commander.provider + '/' + commander.model, startedAt: iso(-8000), finishedAt: iso(-4000) }],
  };
  const selfCrew = { commander, reviewer: 'commander', review: { enabled: true, maxRounds: 1, integrate: false } };
  const selfReview = { verdict: 'pass', round: 1, route: commander.provider + '/' + commander.model, reviewedAt: iso(-100), text: 'VERDICT: pass' };
  const v = T.buildCrewView({ profiles: [], crew: selfCrew, run: Object.assign({}, base, { crew: selfCrew, reviews: [selfReview], review: selfReview }) }, Date.now());
  assert.equal(v.reviewByCommander, true);
  assert.equal(v.stages.find(s => s.id === 'review').labelKey, 'stageReviewSelf');
  assert.equal(v.stages.find(s => s.id === 'review').idx, 0);
  assert.equal(v.layers.find(l => l.id === 'review').hintKey, 'layerReviewSelfHint');
  const selfCall = v.calls.find(c => c.kind === 'review');
  assert.equal(selfCall.subtitleKey, 'commander');
  assert.equal(selfCall.idx, 0);
  assert.match(selfCall.routeText, /aicoder-gpt\/gpt-6\.3-astra/);

  const customCrew = { commander, reviewer: { provider: 'deepseek-official', model: 'deepseek-v4-pro' }, review: { enabled: true, maxRounds: 1, integrate: false } };
  const customReview = { verdict: 'pass', round: 1, route: 'deepseek-official/deepseek-v4-pro', reviewedAt: iso(-100), text: 'VERDICT: pass' };
  const v2 = T.buildCrewView({ profiles: [], crew: customCrew, run: Object.assign({}, base, { crew: customCrew, reviews: [customReview], review: customReview }) }, Date.now());
  assert.equal(v2.reviewByCommander, false);
  assert.equal(v2.stages.find(s => s.id === 'review').labelKey, 'stageReview');
  assert.equal(v2.stages.find(s => s.id === 'review').idx, 1);
  const customCall = v2.calls.find(c => c.kind === 'review');
  assert.equal(customCall.subtitleKey, 'reviewer');
  assert.equal(customCall.idx, 1);
});

test('EN and ZH dictionaries have parity and all stage/call label keys resolve', () => {
  const T = loadClient();
  const readDict = (name) => {
    const start = source.indexOf('const ' + name + ' = {');
    const end = source.indexOf('\n    };', start);
    return Function('return (' + source.slice(start + 'const '.length, end + 6).replace(new RegExp('^' + name + ' = '), '') + ')')();
  };
  const EN = readDict('EN'), ZH = readDict('ZH');
  assert.deepEqual(Object.keys(EN).sort(), Object.keys(ZH).sort());
  const v = T.buildCrewView({ profiles: [], crew, run: { runId: 'x', status: 'planning', goal: 'g', startedAt: iso(-1000), crew, tasks: [], reviews: [] } }, Date.now());
  for (const stage of v.stages) {
    for (const key of [stage.labelKey, stage.stateLabelKey]) assert.ok(EN[key] && ZH[key], 'stage key ' + key);
  }
  for (const key of ['tPending', 'tRunning', 'tDone', 'tFailed', 'tSkipped', 'verdictPass', 'verdictNeedsRevision', 'verdictReject', 'verdictError',
    'layerCommander', 'layerCommanderHint', 'layerExecute', 'layerExecuteHint', 'layerReview', 'layerReviewHint', 'layerIntegrate', 'layerIntegrateHint',
    'handoffDispatch', 'handoffSubmit', 'handoffFinal',
    'stageReviewSelf', 'layerReviewSelfHint', 'reviewConfigDrift',
    'layerPlanWaiting', 'layerPlanReady', 'layerPlanPreset', 'layerPlanFailed', 'layerExecuteWaiting', 'layerExecuteNone',
    'layerReviewWaiting', 'layerReviewOff', 'layerReviewSkipped', 'layerIntegrateWaiting', 'layerIntegrateOff', 'layerIntegrateSkipped', 'consultThread']) assert.ok(EN[key] && ZH[key], key);
});
