/** Authenticated web routes the Model Crew panel uses. Raw webServer routes do
 * not inherit Connection's auth fence, so every handler is gated explicitly. */
import { join } from 'node:path';
import { loadProfiles, upsertProfile, removeProfile } from './profiles.js';
import { readJson as readJsonFile, writeJsonAtomic } from './util.js';
import { normalizeCrewConfig } from './orchestrator.js';
import { planTemplates, getPlanTemplate } from './templates.js';

const PREFIX = '/plugins/dsh-model-crew';
const WEB_SERVER_KEYS = ['webServer', 'httpServer'];
const WORKSPACE_KEYS = ['workspaceRegistry', 'workspace'];

class BodyError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

async function readBody(req, maxBytes = 256_000) {
  const raw = await new Promise((resolve, reject) => {
    let size = 0; let settled = false; const chunks = [];
    const finish = (err) => {
      if (settled) return; settled = true;
      req.off('data', onData); req.off('end', onEnd); req.off('aborted', onAborted); req.off('error', onError);
      if (err) { chunks.length = 0; req.once('error', () => {}); req.resume(); reject(err); }
      else resolve(Buffer.concat(chunks).toString('utf8'));
    };
    const onData = (c) => { const b = Buffer.isBuffer(c) ? c : Buffer.from(c); size += b.length; if (size > maxBytes) finish(new BodyError('request body too large', 413)); else chunks.push(b); };
    const onEnd = () => finish();
    const onAborted = () => finish(new BodyError('request aborted', 400));
    const onError = () => finish(new BodyError('invalid request body', 400));
    req.on('data', onData); req.once('end', onEnd); req.once('aborted', onAborted); req.once('error', onError);
  });
  let value;
  try { value = raw.trim() === '' ? {} : JSON.parse(raw); } catch { throw new BodyError('invalid JSON', 400); }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new BodyError('body must be an object', 400);
  return value;
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(obj));
}

/** Register routes once webServer + workspaceRegistry are bound; returns a disposer. */
export function registerCrewWeb(ctx, { orchestrator, config, modelManager }) {
  const disposers = [];
  let registered = false;

  const tryRegister = () => {
    if (registered) return;
    const rawServer = ctx.get(WEB_SERVER_KEYS[0]) ?? ctx.get(WEB_SERVER_KEYS[1]);
    const registry = ctx.get(WORKSPACE_KEYS[0]) ?? ctx.get(WORKSPACE_KEYS[1]);
    if (rawServer === undefined || registry === undefined) return;
    registered = true;

    // DSH >= 0.2.2-rc.2 removed connection.requestRejection: WebServer admission
    // (auth: 'required' by default) runs before the handler and passes the admitted
    // Peer as a trailing argument. Only the legacy surface needs a manual gate.
    const connection = ctx.get('connection');
    const hasLegacyAdmission = connection !== undefined && typeof connection.requestRejection === 'function';
    const gate = (req, res) => {
      if (!hasLegacyAdmission) return true;
      const rejection = connection.requestRejection(req);
      if (rejection !== undefined) {
        sendJson(res, rejection, { error: rejection === 503 ? 'authentication unavailable' : rejection === 401 ? 'unauthorized' : 'forbidden' });
        return false;
      }
      return true;
    };

    const workspacePaths = () => {
      try { return registry.list().map((w) => w.path); } catch { return []; }
    };

    /** Resolve a state root from a live session agent, a registered workspace path, or the first workspace. */
    const resolveRoot = (sessionId, workspacePath) => {
      if (sessionId) {
        const agent = ctx.agents?.get?.(sessionId);
        const cwd = agent?.session?.header?.cwd;
        if (cwd) return { root: join(cwd, config.stateDir), agent, workspace: cwd };
      }
      const paths = workspacePaths();
      if (workspacePath && paths.includes(workspacePath)) return { root: join(workspacePath, config.stateDir), agent: undefined, workspace: workspacePath };
      if (paths.length > 0) return { root: join(paths[0], config.stateDir), agent: undefined, workspace: paths[0] };
      return { root: undefined, agent: undefined, workspace: undefined };
    };

    const register = (route) => {
      const d = rawServer.register({
        ...route,
        async handler(req, res) {
          if (!gate(req, res)) return;
          try { await route.handler(req, res); }
          catch (err) {
            const status = err instanceof BodyError ? err.status : 500;
            if (!res.headersSent) sendJson(res, status, { error: String(err?.message ?? err) });
            else { try { res.end(); } catch { /* ignore */ } }
          }
        },
      });
      if (typeof d === 'function') disposers.push(d);
    };

    register({
      kind: 'exact', path: `${PREFIX}/state`,
      async handler(req, res) {
        const url = new URL(req.url ?? '/', 'http://x');
        const sessionId = url.searchParams.get('session')?.trim() || undefined;
        const workspacePath = url.searchParams.get('workspace')?.trim() || undefined;
        const { root, workspace } = resolveRoot(sessionId, workspacePath);
        if (!root) { sendJson(res, 200, { profiles: [], plan: null, run: null, crew: normalizeCrewConfig({}), workspace: null, note: 'no workspace' }); return; }
        const profiles = loadProfiles(root);
        const plan = readJsonFile(join(root, 'plan.json')) ?? null;
        const run = readJsonFile(join(root, 'run.json')) ?? null;
        const crew = normalizeCrewConfig(readJsonFile(join(root, 'crew.json')) ?? {});
        const historyRaw = readJsonFile(join(root, 'history.json'));
        const history = Array.isArray(historyRaw) ? historyRaw.slice(0, 10) : [];
        sendJson(res, 200, { profiles, plan, run, crew, history, workspace });
      },
    });

    register({
      kind: 'exact', path: `${PREFIX}/models`,
      async handler(_req, res) { sendJson(res, 200, await orchestrator.availableModels()); },
    });

    register({
      kind: 'exact', path: `${PREFIX}/templates`,
      async handler(_req, res) { sendJson(res, 200, { templates: planTemplates() }); },
    });

    register({
      kind: 'exact', path: `${PREFIX}/plan`,
      async handler(req, res) {
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'POST required' }); return; }
        const body = await readBody(req);
        const agent = body.sessionId ? ctx.agents?.get?.(body.sessionId) : undefined;
        if (!agent) { sendJson(res, 400, { error: 'open the session first (no live agent)' }); return; }
        let tasks = body.tasks; let template = undefined;
        if (body.template) {
          const tpl = getPlanTemplate(String(body.template).trim());
          if (!tpl) { sendJson(res, 400, { error: `unknown template "${body.template}"` }); return; }
          tasks = tpl.tasks;
          template = tpl.id;
        }
        const plan = orchestrator.setPlan(agent, { goal: body.goal, tasks });
        sendJson(res, 200, { plan, template });
      },
    });

    register({
      kind: 'exact', path: `${PREFIX}/profile`,
      async handler(req, res) {
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'POST required' }); return; }
        const body = await readBody(req);
        const { root } = resolveRoot(body.sessionId, body.workspace);
        if (!root) { sendJson(res, 400, { error: 'no workspace resolved' }); return; }
        if (body.op === 'remove') {
          const removed = removeProfile(root, String(body.id ?? ''));
          if (!removed) { sendJson(res, 404, { error: `profile "${body.id}" not found` }); return; }
          sendJson(res, 200, { removed: body.id, profiles: loadProfiles(root) });
          return;
        }
        if (!body.profile || typeof body.profile !== 'object') { sendJson(res, 400, { error: 'profile object required' }); return; }
        const profile = upsertProfile(root, body.profile);
        sendJson(res, 200, { profile, profiles: loadProfiles(root) });
      },
    });

    register({
      kind: 'exact', path: `${PREFIX}/run`,
      async handler(req, res) {
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'POST required' }); return; }
        const body = await readBody(req);
        const agent = body.sessionId ? ctx.agents?.get?.(body.sessionId) : undefined;
        if (!agent) { sendJson(res, 400, { error: 'open the session first (no live agent)' }); return; }
        if (body.retryFailed) sendJson(res, 200, await orchestrator.retryFailed(agent));
        else sendJson(res, 200, await orchestrator.run(agent, { autoPlan: Boolean(body.autoPlan), goal: body.goal }));
      },
    });

    register({
      kind: 'exact', path: `${PREFIX}/crew`,
      async handler(req, res) {
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'POST required' }); return; }
        const body = await readBody(req);
        const { root, agent } = resolveRoot(body.sessionId, body.workspace);
        if (!root) { sendJson(res, 400, { error: 'no workspace resolved' }); return; }
        const cfg = normalizeCrewConfig(body.crew ?? {});
        if (agent) orchestrator.setCrew(agent, cfg);
        else writeJsonAtomic(join(root, 'crew.json'), cfg);
        sendJson(res, 200, { crew: cfg });
      },
    });

    register({
      kind: 'exact', path: `${PREFIX}/models-manage`,
      async handler(req, res) {
        if (!modelManager) { sendJson(res, 503, { error: 'model management unavailable' }); return; }
        if (req.method === 'GET') { sendJson(res, 200, await modelManager.list()); return; }
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'GET or POST required' }); return; }
        const body = await readBody(req);
        switch (body.op) {
          case 'list': sendJson(res, 200, await modelManager.list()); return;
          case 'discover': sendJson(res, 200, await modelManager.discover(body)); return;
          case 'add': sendJson(res, 200, await modelManager.add(body)); return;
          case 'remove': sendJson(res, 200, await modelManager.remove(body)); return;
          default: sendJson(res, 400, { error: `unknown op "${body.op}"` });
        }
      },
    });

    register({
      kind: 'exact', path: `${PREFIX}/stop`,
      async handler(req, res) {
        if (req.method !== 'POST') { sendJson(res, 405, { error: 'POST required' }); return; }
        const body = await readBody(req);
        const agent = body.sessionId ? ctx.agents?.get?.(body.sessionId) : undefined;
        if (!agent) { sendJson(res, 400, { error: 'open the session first (no live agent)' }); return; }
        sendJson(res, 200, orchestrator.stop(agent));
      },
    });
  };

  tryRegister();
  const off = ctx.on('internal/service', () => tryRegister());
  if (typeof off === 'function') disposers.push(off);

  return () => { for (const d of disposers) { try { d(); } catch { /* ignore */ } } };
}
