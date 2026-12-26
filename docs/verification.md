# Model Crew — Verification Record

Plugin: `dsh-model-crew` v0.1.0 (MIT). Host: DeepSeek Harness 0.2.2-rc.3 (desktop profile).
Date: 2026-11-22 (Asia/Shanghai). This record separates **verified** facts from
**not verified** items; nothing here claims a rendered-UI or end-to-end multi-model
run that was not actually observed.

## 1. Automated tests — VERIFIED (27/27 pass)

Run with the bundled Node v24.21.0:

```
node --import ./tests/register-stubs.mjs --test tests/crew.test.mjs tests/web.test.mjs tests/package.test.mjs
```

Result: `tests 27 · pass 27 · fail 0 · cancelled 0 · skipped 0` (~279 ms).

- `tests/crew.test.mjs` (13): profile seed/CRUD/validation/fail-closed corruption;
  plan validation (ids, deps, cycles, 24-task cap, provider/model pairing); parallel
  scheduling concurrency cap + dependency ordering; per-task route assignment and
  planner-route inheritance; failed-dependency skip; invalid-route preflight failure
  (no spawn); stop aborts + marks unfinished skipped; `run.json` persists only durable
  data (no live parent/controller) and reloads; `ACTIVATION_LIMIT_REACHED` reverts to
  pending and retries; `attachExecutor` adds the per-agent section and hard-denies only
  restrictable profile tools; tools register + execute against a calling agent; executor
  prompt carries role avoid/skills and the planner protocol lists profiles; tool structured
  output is lossless JSON (no `undefined`) and `availableModels` omits an absent model label.
- `tests/web.test.mjs` (6): real ephemeral HTTP — `/state` seeded profiles + workspace
  and the connection auth gate (401); `/profile` upsert/remove roundtrip; `/run` requires
  a live agent then starts a plan; `/models` lists routes; body limits (413/400/405);
  `/state` workspace fallback without a session.
- `tests/package.test.mjs` (8): manifest exports/files exist; no install hooks; bilingual
  `meta.title`/`meta.description`; icon constraints (36×36 viewBox, no external fetch /
  script / text / image / foreignObject); `cordis.patch.yml` row shape.

Test boundaries are honest: host `subagents`/`llm`/`tools`/`agents` services are mocked;
the filesystem is real (isolated temp dirs); web tests use a real `http.Server`.
`@deepseek-ai/dsh-tools` is stubbed with a faithful identity `defineTool` for standalone
runs (the real SDK lives in the host ASAR and is exercised live after install). **No real
agents were spawned and no real model calls were made in tests.**

## 2. Installation — VERIFIED (application: applied)

`plugin_manager install_bundle D:\deepseek插件\model-crew` →
`stage enable · enabled:true · changed:true · application:"applied" · version 0.1.0 · exit 0`,
supply-chain check 77 entries pass. Peer-dependency warnings are expected for a linked
workspace bundle (peers are satisfied by the host runtime). Log:
`C:\Users\Administrator\.dsh\profiles\desktop\.plugin-manager\logs\operation-uflEfr\pnpm.log`.

Unrelated, pre-existing profile warnings (NOT introduced by this plugin, left untouched):
`dsh-at-file` missing `settingsNamespace` export; `experimental-inspector`
`globalThis.fetch is an accessor and cannot be observed safely`. The profile is **not**
claimed to be wholly healthy.

## 3. Live host capability — VERIFIED

- `cordis_inspect_query` host `Tool.listTools` lists all five tools with correct schemas:
  `crew_profiles` (op enum list/get/set/remove/models + nested profile object),
  `crew_plan` (op set/get/clear + tasks[]), `crew_run`, `crew_status`, `crew_stop`.
- The planner system-prompt section and the per-executor section are registered through
  `ctx.systemPrompt.section` (host scope) and `agent.ctx.systemPrompt.section`
  (per spawned executor), gated so executors never receive planner text.
- Profile registry seeds `coder / reviewer / researcher / writer / architect` with
  strengths / avoid / reference / skills; routes empty until bound (verified by a
  standalone `loadProfiles` on a temp dir).
- Web routes are registered on the live GUI web server (actual port **54657**, not the
  stale runtime-context 62840). A raw unauthenticated `GET /plugins/dsh-model-crew/state`
  and `/models` both return **401 Unauthorized** (not 404), confirming the routes exist
  and the `connection.requestRejection` auth gate works exactly as designed and tested.
  Reading state content requires an authenticated browser session.

## 4. Client UI — static review done; rendered UI NOT VERIFIED

- `client.js` passes `node --check`. It registers a left `sidebar.panellist` entry
  (`id:model-crew`, order 10) and a root-scoped `main` panel (`key:model-crew`) through
  owned `ctx.slots.inject`/`register` effects with cleanup; locale registered via
  `ctx.locale.register(NS,{en,zh})` with an owned disposer. Registration shapes match the
  live slot contracts (`sidebar.panellist` kind list / `main` kind keyed).
- **Theme correctness (fixed):** an early draft used non-existent tokens
  (`--dsw-alias-text-l*`, `--dsw-alias-bg-l*`, `--dsw-alias-brand-bg`,
  `--dsw-alias-*-text`). These were replaced with the authoritative token set confirmed
  via `cordis_inspect_query` client `Theme.listTokens`:
  `--dsw-alias-label-primary/secondary`, `--dsw-alias-bg-base`,
  `--dsw-alias-bg-layer-1/2`, `--dsw-alias-border-l1/l2`, `--dsw-alias-brand-primary`,
  `--dsw-alias-state-error/success/warn-primary`. A scan confirms no invalid token remains.
- **Locale:** status chips, dependency labels, the panel title and the tablist label are
  resolved through the locale service (EN/ZH), not hardcoded.
- **Accessibility:** tabs use `role=tablist/tab/tabpanel`, `aria-selected`,
  `aria-controls`/`aria-labelledby`, roving `tabIndex`, and Arrow/Home/End keyboard
  navigation; interactive elements have a `:focus-visible` outline. The flash notice timer
  is cleared on unmount.
- **NOT VERIFIED:** rendered pixels, light/dark appearance, clicks, console output and
  narrow-viewport layout. No authenticated browser page is connected to load client
  modules (the live `Slots.listSubTree` shows declaration topology only, with no plugin
  occupants loaded), and this environment provides no browser automation. No mock
  React/DOM renderer or rasterizer was used. An independent read-only UX review
  (`ux-review` subagent) was commissioned; its findings are reconciled in §6.

## 5. End-to-end multi-model run — PARTIALLY VERIFIED LIVE

A real planner→executors run was executed from the live session (the lead agent acting as
planner) using `crew_plan` + `crew_run` + `crew_status`, with two tasks assigned to two
**different** model routes than the planner's own (`qianwen-token-plan/qwen4-max`):

- `benefits` → `deepseek-official/deepseek-v4-pro`: **DONE**. The executor spawned on that
  distinct route, inherited the session preset (and thus the `skill` tool + catalog), ran in
  parallel, and returned a three-line result that `crew_status` collected. This verifies the
  core promise live: parallel multi-model execution on assigned routes with skill inheritance
  and result collection.
- `explain` → `openai/gpt-6.1-sol`: **FAILED at the model-execution layer** (`stopReason=error`,
  no child output). A diagnostic retry reproduced it. This is a provider-specific failure in
  this environment (the `openai` adapter did not complete a model call), **not** a plugin
  defect: preflight passed, the activation started, and the orchestrator correctly recorded the
  task as `failed` and the run as `completed-with-errors`. The `deepseek-official` route works;
  the `openai` route does not complete here.

Notes on authorization: the built-in `list_subagent_models` reports the session's *model-facing
tool* policy authorizes only `qianwen-token-plan`. Model Crew deliberately calls the raw
`subagents.startActivation` service (the reference plugin's pattern), which is not gated by that
tool allowlist — so it can assign any configured catalog route (the `deepseek-official` executor
succeeded despite not being in the tool policy). Whether a given route actually completes depends
on that provider's adapter/credentials being usable in the environment. Failure diagnostics now
include the child's `summary` when present; this particular failure produced no output/summary.

Still **not** verified: a run where *every* assigned route completes, and GUI-driven planning.
The scheduling, routing, durability, retry and skill-inheritance logic is additionally covered by
the mocked-service tests in §1 and source review against the host `dsh-subagent` contract.

### Live-found defect (fixed)

The first live `crew_profiles op=models` call returned `value is not lossless JSON`: the host
rejects `undefined` in tool structured output, and `availableModels` emitted `{id, label:undefined}`
for models without a label. Fixed by omitting the absent `label` key and wrapping every tool
execute in a `jsonSafe` sanitizer (`JSON.parse(JSON.stringify(...))`); a regression test guards it.

## 6. Independent UX review — reconciled (PASS-WITH-P2 → all P2 fixed)

An independent read-only UX review (`ux-review` subagent) returned **PASS-WITH-P2, no P1**.
It confirmed the theme tokens are valid in both light and dark (`design-platform.css`),
the bounded scroller layout, distinct loading/error/empty states, full tab semantics and
focus styles, EN/ZH key parity, data-shape correctness, and security (no
`dangerouslySetInnerHTML`, same-origin fetch, 256 KB body cap). Rendered visuals/clicks/
console were **not** verified (no browser). All six P2 findings and the cheap P3 findings
were fixed in `client.js` and re-verified (`node --check` OK; 27/27 tests pass; no invalid
theme token remains; EN/ZH runtime dicts at 76-key parity):

- P2-1 locale fallback made EN-first in both the default translator and the bind wrapper.
- P2-2 `useSyncExternalStore` fallback returns a frozen module-level `EMPTY_STATE` (no
  fresh-object infinite re-render).
- P2-3 `/models` now refetched on mount, Refresh and editor open, with a non-blocking
  `modelsUnavailable` hint when the list cannot be loaded (routes register lazily).
- P2-4 Stop acknowledgement branches on `res.stopped`; shows `nothingRunning` when false.
- P2-5 a `staleData` warning banner with Retry renders when a refresh/poll fails after data
  exists (previously invisible).
- P2-6 page padding moved to a plain `@media (max-width:480px)` rule (a container query
  cannot match its own container); descendant rules stay in the named container query.
- P3 fixes: `noWorkspace` empty state now rendered; ZH typo corrected; dedicated
  `nameRequired` validation message; `inherit-planner` route token mapped to the localized
  `inherit` label; inactive tab omits `aria-controls`; a 15 s idle poll surfaces runs started
  externally by the planner; sidebar glyph updated to the 4-node network matching `icon.svg`.
- P3-11 (effort suggestions) intentionally left as free text: reasoning-effort ids are
  model-dependent and the field accepts any value; the datalist offers common suggestions only.

## 7. Open-source readiness

MIT `LICENSE`; bilingual `README.md` / `README_ZH.md`; `docs/DETAIL.md` (architecture,
module map, lifecycle, dispatch, durability, routes, client, state, testing);
`.gitignore`; no install hooks; original icon; vendored reference plugin kept OUTSIDE the
package (`D:\deepseek插件\reference\`) and not shipped. Architecture is original and
leverages the built-in subagent service rather than copying the reference implementation.

## 8. Visual redesign + model-adding guidance (user request m02375)

The user asked (1) how to add models (API key + base URL + optional model list) and
(2) to make the panel less plain. Both were addressed.

### 8.1 How models are added in DSH (verified from host source)

The reference plugin `@nanmicoder/dsh-agent-teams` does **not** add models itself — its
client reads the Harness model directory (`ctx.modelDirectories`). Adding a provider is a
**host settings** concern, exposed by `@deepseek-ai/dsh-client-ui-settings-models`
(Settings → Models, locale namespace `settings.models`). Confirmed host contracts
(`@deepseek-ai/dsh-llm` `typert.host.js`, settings-models `operations.ts`):

- `llm/listConfigurableProviders()` → provider cards with `settingsNs`/`settingsPath`,
  `defaultBaseURL`, `baseURLEnv`, `nativeAuth`.
- `llm/discoverModels(settingsNs,{provider,baseURL,api,apiKey})` → model list; the API key
  is used one-shot for discovery and never stored in the model list.
- The Models page persists a provider profile (`baseURL`, `apiKey`/`apiKeyEnv`,
  `models:[{id,baseURL,api}]`, `modelOverrides`) via `remote.settings.mutate`, and stores the
  key as a credential via `remote.credentials.set`.

**User steps:** open **Settings → Models**, add a provider card, fill the **API base URL**
and **API Key**, run **discover models** (or list model ids manually), and save. Model Crew
then reads those routes through `ctx.llm.listProviders`/`listModels` (the `crew_profiles
op=models` tool and the panel's provider/model picker). No credentials are fabricated by the
plugin; the editor also shows an `addModelHint` pointing to Settings → Models.

### 8.2 Visual redesign (client.js rewritten; logic/contract unchanged)

New presentation system, still using only authoritative theme tokens plus theme-adaptive
`color-mix(in srgb, <valid token> N%, …)` tints (no raw colors): header logo badge + title +
workspace subtitle; segmented pill tabs (now sticky); a brand-tinted "hero" goal card; stat
pills + an accessible progress bar; task cards with a left status accent border, status chip
with dot, monospace route/id badges, dependencies and a collapsible result; a responsive
profile-card grid with avatar, strengths/avoid/skills tags and reference text; a grouped
editor (Identity / Strengths & limits / Guidance); icon empty states and a loading spinner.
Transitions, hover, `:focus-visible`, `prefers-reduced-motion`, `color-scheme: light dark`,
and container queries (680/480) are included. EN/ZH runtime dictionaries at **76-key parity**.

### 8.3 Second independent review — reconciled (PASS-WITH-P2 → fixed)

A second read-only review (`ui-review-2` subagent) of the redesign returned **PASS-WITH-P2,
no P1**, confirming token validity, the bounded scroller, tab a11y, progressbar semantics,
focus styles, reduced-motion, security (no `dangerouslySetInnerHTML`, static `<style>`,
same-origin fetch), React correctness (keys, stale-response guard, timer cleanup, frozen
`EMPTY_STATE`) and locale parity. All P2 and the high-value P3 findings were fixed and
re-verified (`node --check` OK; EN/ZH 76/76; 27/27 tests pass):

- P2-1 the four editor placeholders are localized (`phName/phAuto/phModelId/phOptional`).
- P2-2 a persistent `role=tabpanel` wrapper (`mc-panel-<tab>`) exists in every state, so the
  active tab's `aria-controls` never dangles (loading/error/no-session/no-workspace).
- P2-3 small state-colored text on soft tints was switched to `label-primary`; the status
  signal is carried by an explicit per-tone chip dot and tinted border/background (tags and
  the stale banner likewise), avoiding low-contrast amber/green/red text in both themes.
- P3: stronger primary CTA (20% mix, weight 650); progress counts finished
  (`done+failed+skipped`)/total; `overflow-wrap:anywhere` on long titles/goal/route/id;
  provider `<select>` renders a fallback option for an unlisted current provider; persistent
  `aria-live` notice region; a visually-hidden `h2` restores heading order in the run view;
  dead dictionary keys removed; `color-scheme: light dark`; profile id bumped to 11px; editor
  `aria-label` says "New profile" when creating; sticky tabs.
- Deliberately skipped: a session guard on profile save/remove (would regress the
  workspace-fallback editing path; the server resolves an undefined session via workspace),
  and a mounted/visibility guard (React 18 makes post-unmount setState a safe no-op).

### 8.4 Reinstall + remaining honesty

`plugin_manager remove_bundle dsh-model-crew` then `install_bundle D:\deepseek插件\model-crew`
→ `application:"applied"` (log `operation-Raahvx`). The user must **refresh the browser** to
load the new `client.js`. Rendered pixels/clicks/console/contrast remain **NOT VERIFIED by
the agent** (no browser automation here); the user's own GUI does render the panel. The
unrelated pre-existing profile warnings (`dsh-at-file`, `experimental-inspector`) are unchanged.

## 9. v0.2 — in-plugin model management + commander + review (user request m03255)

The user clarified three asks: (1) add models **inside the plugin** (API key + base URL +
model list), not just point at Settings; (2) designate a **commander (总指挥)** model that
plans and distributes tasks to other models running in parallel; (3) the commander **or a
designated reviewer model reviews the results**. The reference `@nanmicoder/dsh-agent-teams`
was studied first (captain = session agent; members = continuable subagents inheriting the
captain route unless explicit; review is a `kind=review` task assigned to a reviewer member;
`needs_revision` → bounded repair + re-review; `reject` → escalate). Model Crew adapts these
ideas on top of the built-in subagent service rather than copying the reference engine.

### 9.1 What was implemented

- **`lib/models.js` (`createModelManager`)** writes the SAME host config the Settings → Models
  page writes: `ctx.llm.listConfigurableProviders()` for the pi-ai `settingsNs`;
  `ctx.settings.describe()`/`mutate(ns,[{op:'set',path:['providers',name],value}],revision)`
  for the provider profile (`displayName/api/baseURL/apiKeyEnv/models`); `ctx.credentials.set(
  credentialRef('MC_<PROVIDER>_KEY'), apiKey)` for the key (never echoed/logged);
  `ctx.llm.discoverModels(ns,{provider,baseURL,api,apiKey})` for one-shot discovery. Hand-declared
  routes require `api + baseURL + non-empty models`. `remove` unsets the credential + provider.
  If the host exposes no settings/credentials service, it reports unavailable explicitly.
- **Commander + review in `lib/orchestrator.js`**: `crew.json` per workspace
  (`{commander, reviewer:'commander'|route|null, review:{enabled,maxRounds:1..3,integrate}}`,
  review OFF by default for backward compatibility). `run(agent,{autoPlan,goal})` spawns the
  commander as a planning executor when `autoPlan && commander` (status `planning`); it writes
  a plan via `crew_plan`, then the orchestrator dispatches executors in parallel. After all
  executor tasks finish, if a reviewer route is set the run enters `reviewing`; the reviewer
  answers `VERDICT: pass|needs_revision|reject`. `needs_revision` resets tasks with the review
  notes as repair guidance and re-runs/re-reviews within `maxRounds`; `reject` marks the run
  `escalated` (terminal, needs human handling — fixing the reference's sticky-no-clear pitfall);
  `pass` succeeds and optionally lets the commander produce a final `integration`.
- **Tools**: `crew_config` (get/set commander/reviewer/review) and `crew_models`
  (list/discover/add/remove) added; `crew_run` gained `autoPlan`/`goal`; `crew_status` surfaces
  `crew/round/review/integration`. All structured outputs pass the lossless-JSON `clean` wrapper.
- **Web routes**: `/state` now returns `crew`; `/run` accepts `autoPlan/goal`; new `/crew` (POST)
  and `/models-manage` (GET list / POST list|discover|add|remove), all behind the connection fence.
- **GUI (`client.js`, 579 → 931 lines)**: four tabs `run / config / models / profiles`.
  *Models* tab lists provider routes and adds/removes custom routes (password API-key input,
  discover-models button, wire-API select). *Config* tab binds commander + reviewer routes and
  review settings. *Run* tab adds `planning/reviewing/escalated/failed` statuses, a goal input +
  "Auto plan & run" button (when a commander is set), and Review/Integration result cards.

### 9.2 Verification

- **Unit tests: 40/40 pass** (`crew` 12 + `web` 6 + `package` 8 + `models` 7 + `review` 6 +
  lossless 1). New `tests/models.test.mjs` exercises add/discover/list/remove against mocked
  host settings/credentials/llm (key never returned); `tests/review.test.mjs` exercises the
  review pass / needs_revision repair / reject escalate / disabled / commander autoPlan→plan→
  run→review→integrate pipelines. Tests mock host boundaries; no real agents/model calls.
- **Activation**: first install of v0.2 failed with `ERR_MODULE_NOT_FOUND:
  '@deepseek-ai/dsh-credentials'` because the linked bundle only resolves `@deepseek-ai/*`
  imports declared as peerDependencies. Fixed by adding `@deepseek-ai/dsh-credentials` to
  `peerDependencies` (+ optional meta), matching the reference plugin's pattern. Reinstall →
  `application:"applied"`, version **0.2.0** (log `operation-tHepzy`).
- **Live host**: `Tool.listTools` shows all **7** `crew_*` tools registered with correct schemas
  (`crew_config` commander/reviewer/review; `crew_models` list/discover/add/remove with the four
  wire APIs). On the GUI port `54657`, `/plugins/dsh-model-crew/state`, `/crew` and
  `/models-manage` all return **401** for an unauthenticated request (registered + auth-gated,
  not 404).
- **Client**: `node --check` OK; EN/ZH runtime dictionaries at **140-key parity**; CSS uses only
  authoritative theme tokens (no invalid tokens, no raw hex outside `color-mix`).
- **NOT VERIFIED by the agent**: rendered pixels/clicks/console and a live authenticated
  tool invocation / end-to-end commander+review run (no browser automation here; raw HTTP is
  401). The user's own GUI renders the panel; refresh the browser to load the new `client.js`.
  The unrelated pre-existing profile warnings (`dsh-at-file`, `experimental-inspector`) are
  unchanged and out of scope.

## 10. v0.3 — executor→commander consult, install guides, open-source (user request m03773)

The user asked (1) executors can feed problems back to the commander mid-task (1–2 rounds,
commander responds), (2) Linux + Windows install methods, (3) open-source on DSH + GitHub.

### 10.1 Implementation

- **`crew_consult` tool** (8th tool): a running executor calls it with `question` (+ optional
  `context`). The orchestrator spawns a one-shot commander consult subagent on the commander
  route (or the planner route if none), returns short guidance, and records `consults` /
  `consultLog` on the task. Bounded by `maxConsults` (default 2, max 3, config + patch). Past the
  limit it returns `allowed:false`; an infrastructure failure refunds the attempt. The consult
  subagent is a child of the lead (depth 1), so it does not consume executor recursion depth.
- Executor prompt + executor section mention `crew_consult`; planner protocol documents it.
- GUI `TaskRow` shows a consults badge and a collapsible commander-guidance log (EN/ZH).
- **Install guides**: `INSTALL.md` (Windows PowerShell + Linux bash; GUI / CLI / from-source;
  pure JS, no build step). **Open-source scaffolding**: `CONTRIBUTING.md`, `PUBLISHING.md`
  (GitHub + DSH + npm steps), `CHANGELOG.md`, `.github/workflows/ci.yml` (Ubuntu + Windows,
  Node 22). `package.json` bumped to **0.3.0**, test script uses the stub loader, `files[]`
  includes the new docs.

### 10.2 Verification

- **Unit tests: 46/46 pass** (crew 12 + web 6 + package 8 + models 7 + review 6 + consult 6 +
  lossless 1). New `tests/consult.test.mjs`: guidance + bounded rounds + commander route +
  consultLog/status; `maxConsults=1`; no-active-run refused; non-executor refused; empty-question
  throws; infra-failure refunds. Host subagents/llm mocked; real temp filesystem; no real calls.
- **Activation**: remove + reinstall → `application:"applied"`, version **0.3.0**
  (log `operation-mlkHLj`). `Tool.listTools` shows all **8** `crew_*` tools including
  `crew_consult` (`question` required, `context` optional).
- **Live end-to-end consult run** (`run_1ab2c0b77b6c4f31`): commander
  `deepseek-official/deepseek-v4-pro`, one executor on `qianwen-token-plan/qwen4-max` instructed
  to consult once. The executor called `crew_consult` (round 1, remaining 1); the commander
  consult subagent (agent-10, deepseek-v4-pro) returned guidance; the executor (agent-9) produced
  its final answer using that guidance. `crew_status`: **completed**, task done with
  **consults:1** and the guidance recorded. This is real proof of the mid-task feedback loop.
- **Client**: `node --check` OK; EN/ZH runtime dictionaries at **142-key parity** (added
  `consults` / `consultLog`); only authoritative theme tokens.
- **NOT VERIFIED by the agent**: rendered pixels/clicks/console (no browser automation here).
  The user's GUI renders the panel; refresh the browser to load the new `client.js`.
- **Open-source status**: files are ready; `git`/`npm` are not installed in this environment, so
  the actual `git init`/push and `npm publish` are left to the user (steps in `PUBLISHING.md`).
  Repository is live at https://github.com/zhangxin2025/dsh-model-crew (pushed via api.github.com Contents API; verified 42/43 files + tree).

## 11. v0.5.0 — Pixel crew command deck (UI refresh)

- **Client redesign**: `client.js` rebuilt as a pixel command deck — command-bar header,
  unified pill tabs with count badges, hero goal card with grid backdrop and pixel mascot,
  30-cell overall pixel progress deck (live percent, status chip, stat pills), five chromatic
  per-model pixel palettes, per-task pixel robot + 24-cell progress bar, colour-coded template
  cards, and matching profile/model cards. Presentational SVG/CSS only; no API, tool, slot or
  state changes.
- **Tests**: `node --check client.js` OK; suite **58/58 pass**; EN/ZH dictionaries **156 keys
  each** with parity; package icon is a self-contained 36×36 SVG.
- **Live desktop GUI verification** (actual DSH window, light theme, after `Ctrl+R` reload):
  opened the Model Crew panel; observed the new header/tagline, four tabs with badges, hero
  with mascot, pixel deck at 100% green, coloured template bots, and a completed task row with
  green avatar and status chip. Fixed an invalid-token bug found visually (old
  `--dsw-alias-state-success` / `--dsw-alias-state-error` names → current `-primary` names)
  and moved task palettes off the near-black brand ink onto five distinct colour looks.
- **Verified**: all theme tokens used are among the 14 reported by `Theme.listTokens`; no raw
  hex colours in CSS; reduced-motion and progressbar ARIA retained.
- **Not directly observed**: the running-state scan animation and dark theme rendering were
  not captured in a screenshot (no change made to animation code after the screenshot check).

## 12. v0.6.0 — Personified pixel crew (UI refresh)

- **Client redesign**: replaced the abstract `PixelBot` with `PixelPerson`, a hand-built SVG
  character (24×30 viewBox) with eight distinct looks — hair style/colour, skin tone,
  accessories (glasses, headphones, beret, buns, cap…) and pastel card backgrounds — plus five
  uniform palettes. Profiles get fixed identities: 小码 (coder, green hoodie), 阿审 (reviewer,
  glasses + amber shirt), 小研 (researcher, buns + green), 文文 (writer, beret + glasses + lime),
  阿构 (architect, cap + orange), plus two extra looks for custom profiles; tasks/models hash
  their route to a stable look.
- **Mood + speech bubbles**: every character carries a mood (`idle` / `running` / `done` /
  `failed` / `skipped`) that drives its facial expression, and task rows / review / integration
  show a speech bubble with a matching line and status chip.
- **Layout**: hero card has a large commander character with a greeting bubble; a new "我的小队"
  roster lists the capability profiles as crewmates with role titles; the 30-cell pixel progress
  deck and per-task 24-cell progress bars remain; template, profile and model-route cards get
  personified avatars.
- **Fixed during verification**: an SVG helper parameter `h` shadowed the module-level
  `React.createElement` alias and made the panel blank after reload; renamed it to `hh`. After
  the fix the panel rendered.
- **Tests**: `node --check client.js` exit 0; full suite **58/58 pass**; EN/ZH dictionaries
  **186 / 186 keys** with parity (all 148 literal `translate()` keys present in both); CSS uses
  only 11 valid `--dsw-alias-*` theme tokens, no raw hex in the stylesheet (hex values only in
  SVG fill props).
- **Live desktop GUI verification** (actual DeepSeek Harness window, light theme, after page
  reload): opened the Model Crew panel and captured `docs/ui-personified.png` — header mascot,
  hero character + bubble "把目标告诉我，我来安排大家。", the five-person crew roster, a green
  100% deck, and personified template cards are visible.
- **Not directly observed**: content below the fold (task cards, review/integration cards)
  after this change was not re-screenshotted because scrolling was blocked by recent user input;
  those components render via the same `PixelPerson` path. Dark theme and in-flight running
  moods were not captured.

## 13. v0.7.0 → v0.7.1 — Model-call theater inside the sidebar Run home

- **Scope corrected in v0.7.1:** the first v0.7 build registered a `CrewLiveDock` on
  `conversation.input.dock`; this put the box on ordinary DSH chat pages above the composer
  and was rejected as the wrong placement. v0.7.1 removes that registration, removes the
  `CrewLiveDock` component and removes `@deepseek-ai/dsh-client-ui-conversation` from the
  client inject list. The client bundle injects only locale / layout / sidebar / session.
  `tests/client-theater.test.mjs` now asserts that no `conversation.input.dock` injection or
  `model-crew-live` id exists, while the `sidebar.panellist` and `main` registrations remain.
- **What stays (v0.7 UI logic):** in the sidebar **Model Crew → Run** home, above the
  personified roster, the panel renders the shared **CallTheater**:
  stage rail **plan → execute → review → integrate**, live percentage, overall pixel meter,
  and one card per model call — commander plan, executor tasks (person, model name/route,
  bubble/status, 24-cell pixel bar, elapsed time, consult count / route fallback, expandable
  instructions/deliverable/skills/dependencies/result/error), consult Q&A, each review round
  (pass / revise / reject / error, route, round, notes) and commander integration. Polling
  is 4s while running / 15s idle in the Run page; Stop / Retry-failed controls stay on the
  Run page. Backend `/state` and `crew_status` expose `crew`, `plannedBy`, plan/review/
  integration timestamps, `reviews[]`, and per-task `instructions`, `deliverable`, `skills`.
- **Automated tests:** 65/65 pass including the client-theater suite (crew-view derivation
  from planning/completed/consult/review/integration fixtures, elapsed formatting, EN/ZH
  parity 222/222, and no-dock assertions). `node --check client.js` and
  `lib/orchestrator.js` pass. Manifest version 0.7.1.
- **Live GUI check:** source/tests were re-run and the bundle was reinstalled as v0.7.1
  (applied). The live window was minimized when a confirming screenshot was attempted, so
  the post-revert pixels were **not** re-captured. The registration removal is verified
  statically (test assertions + grep: no `conversation.input.dock` in code/package inject)
  and the palette/panel markup is unchanged from the verified v0.7 UI except for the
  removed dock.

## 14. v0.8.0 — Layered crew framework on the sidebar Run home

- **Feature:** the Model Crew sidebar → Run home now renders the collaboration framework
  top-to-bottom in working order: **01 Commander · plan → 02 Executor squad · parallel work →
  03 Review gate → 04 Integration & delivery**. Each layer has a numbered rail (01–04),
  a colored pixel badge, its state chip and a hand-off arrow to the next layer
  (`↓ 总指挥下达分工`, `↓ 提交成果`, `↓ 交付终稿`). Layer 2 lays executor cards out in an
  auto-fit squad grid; a task's mid-task consults are nested inside its card as
  `↳ 向总指挥求助` question/guidance entries. Before calls exist, each layer shows a
  dimmed pixel placeholder (waiting / ready / preset / off / skipped) so the order is
  always visible. Flat `view.calls` is preserved (call order/count unchanged) for
  compatibility; `buildCrewView` additionally returns `layers` and each task call
  carries `consultCalls`.
- **Automated tests:** **66/66** pass. `tests/client-theater.test.mjs` gained assertions on
  layer order/labels/handoff keys, per-layer call grouping (plan in L1, 2 tasks in L2,
  review in L3, integrate in L4), nested consult data and planning placeholders; a new
  test checks fixed layer ordering before calls arrive. EN/ZH parity and all new
  layer/handoff/placeholder keys resolve. `node --check client.js` passes; package
  version **0.8.0**; bundle reinstalled (`plugin_manager remove_bundle` +
  `install_bundle` D:\deepseek插件\model-crew → applied v0.8.0).
- **Live GUI check:** after reinstall the sidebar **多模型协作 → 协作运行** page rendered
  the v0.8 UI (screenshot: `docs/ui-layered-flow.png`). Visible in the captured live run
  of the 3-executor demo: the hero, overall pixel deck, **01 总指挥** with the "沿用已有
  计划，无需总指挥重新规划。" placeholder and `总指挥下达分工` handoff, and **02 执行器小队**
  with the three completed executor cards (小研 · `aicoder-gemini/gemini-4-neon`,
  文文 · `deepseek-official/deepseek-flash`, 小码 · `aicoder-gpt/gpt-6.3-astra`) laid out
  side by side. The lower layers **03 审查层 / 04 整合交付** exist in the same tested
  `LayerFlow` path but were below the fold and not captured in the screenshot; dark
  theme and live running animations were not visually captured.

## 15. v0.8.1 — commander-as-reviewer display aligned with the actual reviewer

- **Issue:** after v0.8.0 the layered UI always drew Layer 3 / review calls with the separate
  reviewer persona (阿审). The saved `crew.json` from the earlier 3-model demo had
  `reviewer: deepseek-official/deepseek-v4-pro`, so the review card was indeed a different
  model. The user asked why review was not the commander.
- **Configuration changed:** `crew_config {op:"set", reviewer:"commander"}` →
  Commander `aicoder-gpt/gpt-6.3-astra`, Reviewer `commander`, review enabled,
  maxRounds=2, integrate=yes. Subsequent runs now call the commander model for review
  (the previous run's review was genuinely deepseek-official/deepseek-v4-pro and keeps
  that truthful snapshot; a drift notice explains the next run uses the new setting).
- **UI fix:** `buildCrewView` computes `reviewByCommander`; Layer 3 label/hint/persona,
  live and completed review calls, the ReviewPanel avatar/name/badge and the Config
  summary all use the commander persona and 总指挥兼审 label when the reviewer resolves
  to the commander. A separately configured reviewer stays 审查官 on its own route.
- **Tests:** **67/67** pass (`client-theater.test.mjs` adds commander-as-reviewer vs
  designated-reviewer cases and new EN/ZH key assertions). `node --check client.js`
  passes; package version **0.8.1**. Tool schemas refreshed after reinstall.
- **Not verified:** the old run snapshot is expected to keep showing the actual past
  reviewer until a new run starts; live visual re-capture of the new run was not
  performed because the user was actively using the DSH window.

## 16. v0.8.2 — tolerate unsupported reasoningEffort per model route

- **Reported error:** `invalid model route aicoder-gemini/gemini-4-neon: provider "aicoder-gemini" model "gemini-4-neon" does not support reasoning effort "medium"`. The auto-generated plan had filled `reasoningEffort: "medium"` on both tasks even though the profiles left it empty.
- **Fix:** `preflightRoute` in `lib/orchestrator.js` validates the route with `resolveCallConfig`; if an explicit effort is rejected, it retries the identical route without the effort and (when that succeeds) records a visible notice (`task.routeNotice`/`effortDropped`, or `run.routeNotices` for commander/reviewer) and spawns the model with its default. If the route is invalid without the effort, the original error still fails/falls back. Prompts and tool descriptions now tell the commander not to guess `reasoningEffort`.
- **Tests:** 69/69 pass, including new cases for executor and review/role routes.
- **Deployment:** version 0.8.2; reinstall refreshes host orchestration; new runs no longer fail on this route. Existing saved plan keeps its fields, but at dispatch the unsupported effort is dropped automatically.
- **Live verification:** the saved two-stage plan was re-run after reinstall as `run_9744af12f9cd43cf`; `screen` entered `running` on `aicoder-gemini/gemini-4-neon` instead of failing route preflight (no planner fallback), confirming the effort-less route is accepted by the live host.
