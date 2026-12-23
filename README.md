# Model Crew (`dsh-model-crew`)

A multi-model orchestration plugin for **DeepSeek Harness (DSH)**. One *planner*
model turns a goal into a task graph and assigns each task to the *executor*
model best suited for it; the executors run **in parallel, each on its own model
route**, and report back. Every executor inherits the session's **skills**, so a
crew can use the same skill catalog as the lead agent.

> Status: v0.8.0. MIT licensed. Built for DSH `>= 0.2.2-rc.3`, Node `>= 22`.
> v0.2 adds: **add models in-plugin** (base URL + API key + model list), a
> **designated commander model** that auto-plans and allocates work, and a
> **review stage** (the commander or a chosen reviewer model reviews results,
> with bounded repair rounds).
> v0.3 adds: **executor → commander mid-task consult** (`crew_consult`, bounded
> 1–3 rounds, default 2), plus Linux/Windows install guides and open-source scaffolding.
> v0.4 adds: **run history + retry-failed-tasks**, **plan templates**, and a
> **route-failure fallback** so a broken executor route degrades instead of dying.
> v0.5 adds: **Pixel UI redesign** — per-model pixel bots and animated pixel
> progress bars in the Run deck, plus refreshed styling across all four tabs.
> v0.6 adds: **a personified pixel crew** — every model gets its own hairdo,
> outfit, accessory and name; mood-aware expressions and speech bubbles for
> idle / running / done / failed / skipped on task cards, review, integration,
> templates and profiles.
> v0.7 adds: a **model-call theater** in the Model Crew panel's Run home plus
> richer run state — a stage rail and one card per model call (commander
> planning, executor tasks, consults, review rounds, final integration) with
> pixel people, speech bubbles, per-call pixel progress and live elapsed time.
> v0.7.1 keeps this UI **inside the sidebar plugin panel only**: no
> `conversation.input.dock` slot is registered and nothing is injected into
> ordinary DSH conversation pages.
> v0.8.0 turns the Run home into a **top-to-bottom layered framework**:
> Layer 1 commander plan → Layer 2 executor squad → Layer 3 review gate →
> Layer 4 integration/delivery, in the order the crew actually works.

![Layered crew framework UI](docs/ui-layered-flow.png)

## What it does

- **Editable capability registry.** Each model profile records its `strengths`,
  what it should `avoid`, a free-text `reference`, recommended `skills`, an
  optional bound `provider`/`model`/`reasoningEffort`, and optional hard
  `denyTools`. You edit these in the GUI or with the `crew_profiles` tool.
- **Planner-driven allocation.** A planner protocol is injected into the lead
  agent: list profiles and available models → build a plan (`crew_plan`) that
  maps each task to a profile/route, respecting `avoid` → show the allocation →
  `crew_run` → wait for completion notices → collect with `crew_status` →
  integrate. The planner is the lead agent itself (it is not spawned).
- **Parallel execution on distinct routes.** The orchestrator spawns executors
  through DSH's built-in subagent runtime (`ctx.subagents.startActivation`) with
  per-task `agentOptions`. Independent tasks run concurrently up to
  `maxConcurrency`; dependent tasks wait for their prerequisites.
- **Guaranteed skill access.** Executors join the parent's current preset
  revision, so they inherit the lead's tools and skill catalog. The plugin never
  restricts the `skill` tool and never overrides the executor preset.
- **A native GUI panel.** "Model Crew" appears in the sidebar: a *Run* view
  (goal, task graph, live status, review/integration results) and a *Profiles*
  editor (bind models, edit strengths/avoid/reference/skills/denyTools).
  Since v0.6 the panel uses a *personified pixel crew* look: each model maps by
  route hash to a unique pixel person (8 hair / accessory / outfit looks + 5
  uniform palettes) with mood-aware expressions and speech bubbles on task,
  review, integration, template and profile cards. A "My crew" roster lists
  the capability profiles as characters (coder, reviewer, researcher, writer,
  architect), alongside the pixel-cell task progress and 30-cell overall deck.
- **Layered model-call theater in the Run home (v0.8, sidebar only since v0.7.1).**
  Open the sidebar **Model Crew → Run** panel. Above the crew roster it shows
  the command framework as four stacked layers in working order — **① 指挥官 · 总指挥规划 → ② 执行层 · 多位执行器并行 → ③ 审查层 · 审查把关 → ④ 整合交付** — linked by numbered rails and hand-off arrows, with a live
  percentage, overall pixel progress meter and one card per model call:
  commander planning, each executor task (model route / pixel person / speech
  bubble / 24-cell pixel progress / elapsed time / consult count / route
  fallback), consult question & guidance, each review round (verdict, route,
  notes) and commander integration. Executors are grouped side by side inside
  Layer 2, and each executor's mid-task consult is nested under its card as
  `↳ 向总指挥求助` so the hierarchy stays readable. "Expand details" reveals instructions,
  deliverable, skills, dependencies, result and error. It polls every 4s
  while running and 15s while idle, with Stop / Retry-failed controls. No
  `conversation.input.dock` registration exists; the box is never injected
  into ordinary DSH chat pages.
- **Add models in-plugin (v0.2).** A *Models* tab adds provider routes directly:
  base URL, wire protocol (`api`), an API key (stored in the host credential
  store, never echoed), and a discovered or hand-entered model list. It writes
  the same host config as Settings → Models, so new routes appear immediately in
  the profile/task route pickers.
- **Designate a commander (v0.2).** A *Config* tab binds a commander model route.
  With auto-plan enabled, the commander is spawned as a planning executor that
  reads the capability registry and available routes, writes a task graph with
  `crew_plan`, and the orchestrator then dispatches executors in parallel. With
  no commander, the current session (lead agent) plans, as in v0.1.
- **Review stage (v0.2).** Designate the reviewer as the commander or another
  model route. After all executor tasks finish, the reviewer grades the results
  against the goal as `pass / needs_revision / reject`: `needs_revision` triggers
  bounded automatic repair + re-review; `reject` escalates for human handling;
  `pass` succeeds. Optionally the commander produces a final integration. The
  verdict and integration are shown in the Run view.
- **Mid-task consult (v0.3).** An executor that gets stuck can call `crew_consult`
  to ask the commander model for guidance and continue. Consults per task are
  bounded by `maxConsults` (default 2, max 3); the round count and commander
  guidance are recorded on the task and shown in the Run view. A failed commander
  call refunds the attempt rather than blocking the task.
- **Run history & retry (v0.4).** Every completed or stopped run is recorded with
  its status, goal, summary and review verdict (capped at `runHistoryLimit`,
  default 10). `crew_run retryFailed` (or the Run-view button) re-runs only the
  failed/skipped tasks of the previous run — a new `runId` linked via
  `retriedFrom` — keeping completed tasks intact.
- **Plan templates (v0.4).** `crew_plan op=templates` lists five ready-made task
  graphs (code-review, research-report, doc-writing, bug-fix, decision-memo) wired
  to the default capability profiles; `op=apply` (or the Run-view quick-entry)
  stages one instantly.
- **Route-failure fallback (v0.4).** If an executor's assigned route fails to
  resolve or spawn (`fallbackOnError`, default true), the task falls back to the
  inherited planner route exactly once and is marked `routeFallback`, instead of
  failing silently.

## How it works

![Model Crew workflow](docs/workflow.png)

See [docs/workflow.md](docs/workflow.md) for the Mermaid source and per-stage notes.

## How it differs from a generic agent team

DSH already ships subagents and an agent-team task board. Model Crew does **not**
reimplement spawning, mailboxes or scheduling primitives. It adds the layer that
makes *heterogeneous models* useful: a durable, editable description of what each
model is good at (and must not do), a planner protocol that allocates work against
those descriptions, and a guarantee that every executor can read skills. It
leverages the host subagent service rather than duplicating it.

Inspired by the architecture of
[`@nanmicoder/dsh-agent-teams`](https://github.com/NanmiCoder/dsh-agent-teams)
(MIT). Model Crew is an independent implementation, not a fork.

## Install

Full **Windows / Linux** instructions are in [INSTALL.md](INSTALL.md) (GUI / CLI /
from-source).

Install the workspace bundle through the plugin manager (do not hand-edit the
profile):

```
plugin_manager install_bundle  D:\path\to\model-crew
```

or add the bundle directory from the DSH GUI plugin manager; you
can also enter `github:zhangxin2025/dsh-model-crew` or the npm name
`dsh-model-crew@0.8.0`. After installation the eight `crew_*` tools, the planner
prompt section, the web routes and the sidebar panel activate together. Replacing
an installed package requires a restart to load fresh JS; a newly added bundle
activates via HMR.

## Use

### From the GUI

1. Open the **Model Crew** sidebar panel.
2. In **Models**, add provider routes (base URL + protocol + API key + model
   list), or configure them in Settings → Models.
3. In **Profiles**, bind a real `provider` + `model` to each role (or leave a
   profile unbound to inherit the planner's route). Edit strengths / avoid /
   reference / skills / denyTools to describe each model.
4. In **Config**, designate the commander and reviewer routes and enable review
   with a repair-round budget (optional).
5. Ask the lead agent to plan a goal, or click "Auto plan & run" to let the
   commander build the graph and allocate work; review the allocation, then run.
6. Watch the **Run** view: tasks move `pending → running → done/failed/skipped`,
   each showing its route, dependencies and result; the review stage shows the
   verdict and repair round, and a passing run shows the integration. Stop anytime.

### From tools

| Tool | Purpose |
| --- | --- |
| `crew_profiles` | `list` / `get` / `set` / `remove` profiles; `models` lists available routes |
| `crew_plan` | `set` a goal + task graph; `get` / `clear` the staged plan; `templates` lists ready-made plans; `apply` stages one |
| `crew_run` | Start the staged plan (spawns executors); `autoPlan:true` + `goal` lets the commander plan first; `retryFailed:true` re-runs the previous run's failed/skipped tasks |
| `crew_status` | Read the live run, per-task status, review verdict and integration |
| `crew_stop` | Abort in-flight executors and mark unfinished tasks skipped |
| `crew_config` | `get` / `set` commander + reviewer routes and review settings (enabled/maxRounds/integrate) |
| `crew_models` | `list` / `discover` / `add` / `remove` host model routes (add models in-plugin) |
| `crew_consult` | Executor asks the commander mid-task (`question` + optional `context`), bounded by `maxConsults` |

A task: `{ id, title, instructions, deliverable, profile?, provider?, model?,
reasoningEffort?, dependsOn?, skills? }`. Route resolution order is
**task route → profile route → inherit planner**. Dependencies must exist, be
acyclic, and a task only starts when all its dependencies are `done`.

## Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `stateDir` | `.model-crew` | Per-workspace state directory (profiles/plan/run) |
| `executorProvider` | `spawn` | Subagent provider used for executors |
| `maxConcurrency` | `3` | Max executors running at once |
| `maxConsults` | `2` | Max commander consults per executor task (1–3) |
| `fallbackOnError` | `true` | Fall back a task to the planner route once when its route fails |
| `runHistoryLimit` | `10` | Max retained run-history entries (≤ 100) |
| `promptSectionOrder` | `118` | Order of the injected planner prompt section |

State files live under `<workspace>/<stateDir>/`: `profiles.json`, `plan.json`,
`run.json`, `crew.json`, `history.json`. The registry is seeded with five starter roles (coder,
reviewer, researcher, writer, architect) on first use; corrupt state fails closed
rather than silently resetting.

`crew.json` holds the commander/review configuration:
`{ commander: {provider,model,reasoningEffort?}|null, reviewer: 'commander'|{provider,model}|null,
review: { enabled:boolean, maxRounds:1..3, integrate:boolean } }`. Review is off by
default for backward compatibility.

## Commander and review (v0.2)

- **Commander.** Bind a model route, then `crew_run` with `autoPlan:true` (the GUI
  "Auto plan & run") first spawns the commander as a planning executor. It reads
  the capability registry and available routes, calls `crew_plan` to write a task
  graph (it does not run tasks itself), and the orchestrator dispatches executors
  in parallel. With no commander, the lead session plans (as in v0.1).
- **Reviewer.** Set to `commander` (the commander doubles as reviewer) or another
  model route. With `review.enabled`, once all executor tasks reach a terminal
  state the run enters `reviewing`; the reviewer receives the goal and each task's
  output and answers with a final line `VERDICT: pass|needs_revision|reject`.
  - `pass`: succeed; if `integrate` is on and a commander is set, the commander
    then produces a final integration.
  - `needs_revision`: the review notes become repair guidance; tasks are reset
    and re-run, then re-reviewed, within `maxRounds` (1–3).
  - `reject`: the run is marked `escalated` (needs human handling); no auto-repair.
- New run statuses: `planning / reviewing / escalated / failed`. The verdict,
  round and integration are shown in the Run view.

## Mid-task consult (v0.3)

While a task is running, an executor that hits a problem can call
`crew_consult({ question, context? })` to ask the **commander model**:

- The orchestrator spawns a one-shot "commander consult" subagent on the commander
  route (or the planner's route if none is set), passing the goal, current task,
  question and context, and returns short actionable guidance; the executor then
  continues.
- Consults per task are bounded by `maxConsults` (default 2, max 3). Past the limit
  the tool returns `allowed:false`; the executor should decide on its own or note
  the uncertainty in its output instead of asking repeatedly.
- Each consult is recorded on the task as a `consults` count and a `consultLog`
  (round / question / guidance), shown in the Run view.
- Available only while the run is `running` and the caller is a recognized
  executor; an infrastructure failure refunds the attempt.
- The consult subagent is a child of the planner (lead), at depth 1, so it does not
  consume the executor's recursion depth.

## Add models in-plugin (v0.2)

`crew_models` (or the GUI *Models* tab) writes provider routes into the host LLM
config — the same source as Settings → Models:

1. `discover`: probe model ids from a `baseURL` + `api` (+ a one-shot `apiKey`).
2. `add`: `provider` (route name), `api` (`openai-completions` / `openai-responses`
   / `anthropic-messages` / `google-generative-ai`), `baseURL`, `apiKey` (stored in
   the host credential store under a ref like `MC_<PROVIDER>_KEY`, never echoed or
   logged), and `models` (id list). A hand-declared route requires api + baseURL +
   a non-empty model list.
3. `remove`: delete the route and clean up its credential reference.

New routes appear immediately in `crew_profiles models` and the profile/task route
pickers. If the host exposes no settings/credentials service, model management
reports unavailable explicitly rather than failing silently.

## Model routes and authorization

Executors are spawned with explicit `agentOptions` through the subagent service,
so a crew can use **different models per task** as long as those routes are
configured in your DSH model settings. Bind routes in profiles or per task; an
unbound task inherits the planner's current route. Routes are preflighted with
`llm.resolveCallConfig` so an invalid model id fails the task fast instead of
spawning a broken executor.

## Safety

- `denyTools` are hard-restricted on the executor (intersected with the host's
  restrictable tool names); `avoid` is planner guidance, not a hard gate.
- Web routes are gated by the host connection fence and bounded request bodies.
- Corrupt profiles/plan/run fail closed; runs persist only durable data.
- The plugin adds no install hooks and no runtime network calls of its own.

## Develop & test

```
node --import ./tests/register-stubs.mjs --test tests/*.test.mjs
```

**66** unit tests (crew/web/package/models/review/consult/retry/templates/client-theater) mock
the host subagent/llm/tool/settings/credential boundaries and use a real temp
filesystem and real ephemeral HTTP; they never spawn real agents or call real
models. See
[docs/DETAIL.md](docs/DETAIL.md) for the architecture,
[docs/verification.md](docs/verification.md) for what has been verified, and
[docs/workflow.md](docs/workflow.md) for the workflow diagram.

## Open source

MIT-licensed and ready to publish:

- [INSTALL.md](INSTALL.md) — Windows / Linux install guide
- [CONTRIBUTING.md](CONTRIBUTING.md) — contribution guide
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community code of conduct
- [SECURITY.md](SECURITY.md) — how to report vulnerabilities; what the plugin stores
- [PUBLISHING.md](PUBLISHING.md) — publishing to GitHub / DSH / npm
- [CHANGELOG.md](CHANGELOG.md) — version history
- `.github/workflows/ci.yml` — automated tests on Ubuntu + Windows, Node 22

## License

MIT © 2026 dsh-model-crew contributors. See [LICENSE](LICENSE).
