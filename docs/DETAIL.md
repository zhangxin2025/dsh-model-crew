# Model Crew — architecture detail

This document explains how `dsh-model-crew` is put together and why. It is a
Host plugin (Node, ESM) plus a native Web client module. It does **not** fork or
reimplement DSH's subagent runtime; it orchestrates it.

## Module map

| File | Responsibility |
| --- | --- |
| `lib/index.js` | Plugin entry: `name`, `inject`, `Config`, `apply(ctx, config)`. Wires tools, planner prompt, `agent/created` executor attachment, web routes, model manager, and teardown. |
| `lib/orchestrator.js` | Plan validation, route resolution, parallel dispatch, spawn/preflight, result collection, durable persistence, executor attachment, stop/dispose. v0.2: crew config (`crew.json`), commander auto-plan phase, review/repair/escalate/integrate stage. |
| `lib/models.js` | v0.2 in-plugin model management: writes host pi-ai provider profiles via `ctx.settings.mutate`, stores keys via `ctx.credentials`, discovers via `ctx.llm.discoverModels`. |
| `lib/profiles.js` | Capability registry: seed defaults, normalize/validate, load/save (atomic, fail-closed), CRUD. |
| `lib/prompt.js` | Planner protocol text, executor task prompt (+repair guidance), commander plan/integrate prompts, reviewer prompt, per-agent executor section, profile summary. |
| `lib/tools.js` | Eight `defineTool` tools (`crew_profiles`, `crew_plan`, `crew_run`, `crew_status`, `crew_stop`, `crew_config`, `crew_models`, `crew_consult`); lossless-JSON `clean` wrapper on every execute. |
| `lib/web.js` | Auth-gated, bounded HTTP routes for the GUI (`/state`, `/models`, `/profile`, `/run`, `/crew`, `/models-manage`, `/stop`). |
| `lib/util.js` | Atomic JSON I/O, ids, slugs, agent-name normalization, text clamping, path helpers. |
| `client.js` | Native Web module: sidebar panel + main keyed panel; Run/Config/Models/Profiles views; locale registration. |

## Lifecycle (`apply`)

```
inject = ['tools', 'llm', 'subagents', 'systemPrompt', 'agents']
apply(ctx, config):
  orchestrator = createOrchestrator({ ctx, config })
  ctx.effect(registerCrewTools(ctx, { orchestrator, config }))
  ctx.effect(ctx.systemPrompt.section({ name:'model-crew:planner', order, text }))
  ctx.on('agent/created', payload => orchestrator.attachExecutor(payload.agent))
  hydrate ctx.agents.list() -> attachExecutor
  ctx.effect(registerCrewWeb(ctx, { orchestrator, config }))
  ctx.effect(() => () => orchestrator.dispose())
```

All registrations are ctx-owned effects with disposers; teardown aborts live runs
and clears retry timers.

## Planner vs executor

- The **planner is the lead agent**. The injected prompt section returns the
  planner protocol only for a non-subagent, non-executor agent; for any subagent
  it returns `''`. So executors never receive planner instructions even if the
  descriptor is delayed.
- **Executors** are spawned by the orchestrator. Their task contract is delivered
  in the initial user message (`executorTaskPrompt`), which is guaranteed. A
  per-agent `executorSection` prompt and `denyTools` restriction are attached
  best-effort at `agent/created` (with a short retry for descriptor timing).

## Executor identity and skill inheritance

Each spawn uses a creation label `model-crew:<runId>:<taskId>`. The orchestrator
records `executorsByLabel` **before** `startActivation`, so when `agent/created`
fires it can read the child's `subagent/descriptor` event (`data.label`) and match
the task. The child is spawned **without** an `agentPreset` override, so it joins
the parent's current preset revision and inherits the lead's tools and skill
catalog. The `skill` tool is never restricted.

## Dispatch and durability

- `setPlan` validates ids (`^[A-Za-z0-9_-]{1,40}$`), uniqueness, dependency
  existence, acyclicity (DFS), the 24-task cap, and provider/model pairing; it
  refuses to replace a plan while a run is live.
- `run` snapshots the plan into a live run (`parent`, `controller`, per-task
  status) kept in a `Map` keyed by state root. `dispatch` fills up to
  `maxConcurrency` running tasks whose dependencies are all `done`; broken
  dependencies mark downstream `skipped`.
- `spawnTask` marks the task `running` **synchronously before any await** to
  prevent double-spawn races, preflights the route via `llm.resolveCallConfig`,
  then calls `startActivation`. `ACTIVATION_LIMIT_REACHED` reverts the task to
  `pending` for a later dispatch. Unexpected rejections mark the task `failed`.
- `persistRun` writes only durable fields (strips the live `parent` Agent and
  `controller`); `run.json` is reloadable. `status` reads the live run or the
  persisted snapshot.

## Route resolution and authorization

Resolution order: **task route → profile route → inherit planner**. Executors are
spawned with explicit `agentOptions` through the subagent service, which (unlike
the model-facing `subagent` tool) does not enforce the per-session model allowlist
— appropriate for a user-configured orchestration plugin. Routes are preflighted
so invalid model ids fail fast. Bind real routes in profiles or per task.

## Web surface

Routes are registered lazily once `webServer`/`httpServer` and
`workspaceRegistry`/`workspace` bind (and on `internal/service`). Every handler is
gated by `connection.requestRejection(req)` (503 when no connection service, 401
when rejected). Bodies are bounded (256 KB). State root resolves from the live
agent's cwd, else a registered workspace, else the first workspace.

## Client

`window.__ModuleLoader__.load({ id:'dsh-model-crew', factory })`. The factory
requires `react` from the module table and returns a module that injects
`['slots','locale','sessions']`, registers locale strings, and registers a
`sidebar.panellist` entry (id `model-crew`) plus a `main` keyed panel (key
`model-crew`). The shell auto-wires the panel id to the main key. The current
session id comes from `ctx.sessions.list` via `useSyncExternalStore`. Styling uses
host theme aliases and container queries; no iframe, no primitives import.

## State files

`<workspace>/<stateDir>/profiles.json`, `plan.json`, `run.json`, `crew.json`. Atomic
writes (tmp + rename); corrupt registry fails closed with a clear error. `crew.json`
holds `{commander, reviewer, review:{enabled,maxRounds,integrate}}` (review off by default).

## Commander and review state machine (v0.2)

```
run(agent, {autoPlan, goal}):
  if autoPlan && crew.commander:
    status = 'planning'; spawn commander planner (spawnRoleAgent)
      -> commander calls crew_plan (writes plan.json); read it back; normalize tasks
    status = 'running'; dispatch()
  else:
    status = 'running'; dispatch()   # lead session already staged a plan

dispatch(): fill up to maxConcurrency; deps must all be 'done'; spawnTask per task
  (route = task > profile > inherit planner; preflight llm.resolveCallConfig).

maybeComplete(): when every task is terminal:
  if reviewerRoute(crew) != null: status='reviewing'; startReview()
  else: completeRun()

startReview(): spawn reviewer with goal + task outputs
  verdict = last 'VERDICT: pass|needs_revision|reject' (default needs_revision)
  pass / error / round >= maxRounds -> afterReview()
  needs_revision -> round++; repairGuidance = review text; reset tasks; running; dispatch()

afterReview(): if integrate && commander -> spawn commander integrate -> run.integration
  completeRun(): status = escalated (if reject) | completed-with-errors | completed
```

`reviewerRoute`: disabled (`!enabled || !reviewer`) → undefined; `'commander'` →
`crew.commander`; a route object → itself. `reject` is terminal (`escalated`) so a run
never loops forever — the user restarts after handling it. Role agents (planner/reviewer/
integrator) are spawned through the same subagent service with a `model-crew:<runId>:<role>`
label and retry on `ACTIVATION_LIMIT_REACHED`.

## In-plugin model management (v0.2)

`lib/models.js` writes the same host configuration the Settings → Models page writes:

- `settingsNs` from `ctx.llm.listConfigurableProviders()` (the pi-ai plugin entry id).
- `add`: validate (`provider` slug; hand-declared route needs `api + baseURL + non-empty
  models`); `ctx.credentials.set(credentialRef('MC_<PROVIDER>_KEY'), apiKey)`; then
  `ctx.settings.mutate(ns, [{op:'set', path:['providers', name], value: profile}], revision)`
  where `revision` comes from `ctx.settings.describe()`. The profile references the credential
  by `apiKeyEnv`; the key value is never returned or logged.
- `discover`: `ctx.llm.discoverModels(ns, {provider, baseURL, api, apiKey})` (one-shot key).
- `remove`: read the stored profile's `apiKeyEnv`, `ctx.credentials.unset(ref)`, then
  `settings.mutate` unset `['providers', name]`.
- If `ctx.settings`/`ctx.credentials` are absent, `available` is false and operations report
  unavailable rather than failing silently.

**Peer-dependency note:** a linked bundle resolves bare `@deepseek-ai/*` imports only for
packages declared in `peerDependencies`. `@deepseek-ai/dsh-credentials` (used by `models.js`)
must therefore be listed as an optional peer, alongside `dsh-tools` and `schemastery`;
otherwise activation fails with `ERR_MODULE_NOT_FOUND`.

## Testing approach

Host SDK boundaries (`subagents`, `llm`, `tools`, `agents`, `settings`, `credentials`) are
mocked; the filesystem and HTTP are real (temp dirs, ephemeral server). Loader hooks stub
`@deepseek-ai/dsh-tools` `defineTool` and `@deepseek-ai/dsh-credentials` brand helpers as
identity for standalone runs, since host packages live inside the ASAR and are not resolvable
by plain Node. No real agents or model calls are made by the test suite (40 tests).