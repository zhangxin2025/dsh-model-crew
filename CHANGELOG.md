# Changelog

All notable changes to `dsh-model-crew` are documented here. This project follows semantic versioning.

## [0.8.3]

### Changed
- Default executor concurrency raised from 3 to **4** (`maxConcurrency: 4`) in the bundle patch and plugin defaults; README/README_ZH updated to match.

## [0.8.2]

### Fixed
- **Unsupported `reasoningEffort` no longer breaks a model route.** Preflight now calls `resolveCallConfig` with the requested effort, and if the provider rejects it (for example `aicoder-gemini/gemini-4-neon` rejecting `"medium"`), retries the same route without `reasoningEffort` and uses the model default. A genuine invalid route still fails and falls back as before.
- Effort downgrade is recorded as `task.routeNotice` / `task.effortDropped` (exposed via `crew_status`) or `run.routeNotices` for commander/reviewer routes, so the change is visible rather than silent.
- Auto-plan prompts and tool descriptions now instruct the commander not to invent a default `reasoningEffort`; leave it empty unless the user explicitly requests one.

### Verified
- Tests **69/69** pass, including two new regression tests for executor and review routes with unsupported effort.

## [0.8.1]

### Fixed
- **Commander-as-reviewer is now visible as the commander in the UI.** When `reviewer` is `"commander"` (the default after selecting 总指挥兼审 in Config), Layer 3 uses the commander persona and the label **总指挥兼审**, the live/completed review call card shows the commander avatar and subtitle, and the review result panel shows 小码 with a 总指挥兼审 badge. A separately designated reviewer still shows 审查官 on its own route. Previously the UI always rendered 阿审 for review even when the commander actually judged the results.
- Added a reviewer-drift notice: if the current reviewer setting differs from the completed run's snapshot, the run keeps showing the model that actually reviewed it and explains that the next run follows the current setting.

### Changed
- `buildCrewView` exposes `reviewByCommander`; added `stageReviewSelf`, `layerReviewSelfHint`, `reviewConfigDrift` EN/ZH keys; `reviewerCommander` copy clarified to 总指挥兼审（自审）.
- Tests grown from 66 to **67**; version 0.8.1.

### Verified
- 67/67 tests pass; `node --check client.js`; EN/ZH dictionary parity.

## [0.8.0]

### Added
- **Layered crew framework on the Run home** — the flat horizontal stage rail is replaced by four stacked layers in actual working order: **① Commander · plan → ② Executor squad · parallel work → ③ Review gate → ④ Integration & delivery**. Numbered rails (`01`–`04`), layered accent colors, avatar badges and hand-off arrows (`↓ 派出任务`, `↓ 提交成果`, `↓ 交付终稿`) make the command chain explicit.
- **Executor squad grid** — Layer 2 arranges executor cards side by side in an auto-fit grid, and each executor's mid-task consults are nested inside its card as `↳ 向总指挥求助` question/answer entries, keeping the flat `calls` array for compatibility.
- **Layer placeholders** — before a run/plan exists and while the commander is still planning, each layer shows its own waiting/ready/off/skipped placeholder (dim pixel person + explanatory copy) instead of hiding the layer.
- 25 new EN/ZH locale keys (`layer*`, `handoff*`, `consultThread`) with parity.

### Changed
- `buildCrewView` now also returns `layers` (ordered `plan`, `execute`, `review`, `integrate`, each with `order`, `stage`, `calls`, `handoffKey`, `placeholderKey`); `CallTheater` renders `LayerFlow`. Agent consult calls are still present in `view.calls` (callCount/order unchanged) and are now also attached to `taskCall.consultCalls`.
- `package.json` version 0.8.0; tests grown from 65 to **66** (`tests/client-theater.test.mjs` verifies layer ordering, per-layer call grouping, nested consults and layer placeholders).
- README / README_ZH / docs updated with the layered framework UI.

### Verified
- 66/66 tests pass; `node --check client.js`; EN/ZH dictionary parity.

## [0.7.1]

### Changed
- **Scope corrected to the sidebar plugin panel only.** Removed the `conversation.input.dock` slot injection, the `CrewLiveDock` component and the `@deepseek-ai/dsh-client-ui-conversation` client dependency. Ordinary DSH conversation pages (including the area above the composer) no longer receive any Model Crew UI.
- The v0.7 **model-call theater** — stage rail (plan → execute → review → integrate), per-model-call cards with the pixel person, speech bubble, 24-cell pixel progress, elapsed time, consult/review/integration details and "expand details" — remains available in the sidebar **Model Crew → Run** home above the crew roster.
- Version bumped to 0.7.1; tests updated to assert that no conversation dock is registered while sidebar + main slots still are. Docs updated accordingly.

### Verified
- 65/65 tests pass; `node --check client.js` / `lib/orchestrator.js`; manifest inject list has 4 services (locale/layout/sidebar/session) and no conversation service.
- Reinstalled bundle; after reload the ordinary DSH conversation page shows no Model Crew box above the composer, while the Model Crew sidebar panel still renders the theater.

## [0.7.0]

### Added
- **Model-call theater in the sidebar Run home**: the Run tab renders the stage rail (**plan → execute → review → integrate**), big live percentage, overall pixel meter and a **CallTheater** with one card per model call — commander planning, every executor task, mid-task consult Q&A, every review round (verdict, route, notes) and commander integration. Each card shows the pixel person, model route, speech bubble, pixel progress bar, live elapsed time, consult count / route fallback and expandable instructions, deliverable, skills, dependencies, result and error details.
- **`buildCrewView` / `CallTheater` model-call logic**: pure derivation shared by the Run tab. Elapsed-time ticking while running; polling at 4s active / 15s idle in the panel; Stop and Retry-failed controls right in the page.
- **Richer run state in `crew_status`: `status()` and `/state`** now expose `crew` (run snapshot), `plannedBy`, `planStartedAt` / `planFinishedAt`, `reviewStartedAt`, `reviews[]` (all review rounds, including error entries), `integrationStartedAt` / `integrationFinishedAt`, and per-task `instructions`, `deliverable`, `skills`. The orchestrator records these timestamps during planning, review, repair and integration.

### Changed
- `package.json` version 0.7.0.
- EN/ZH dictionaries grown to 222 keys each (parity checked).
- Tests grown from 58 to **65** (new `tests/client-theater.test.mjs` covers crew-view derivation, planning/review/integration calls, review deduplication, retry/failure view and EN/ZH key resolution).

### Verified
- 65/65 tests pass; `node --check client.js` / `lib/orchestrator.js`; EN/ZH parity (222/222); valid theme tokens only.

## [0.6.0]

### Added
- **Personified pixel crew**: the static `PixelBot` is replaced by `PixelPerson` — eight distinct looks (hairstyle, accessories, outfit) with their own names and pastel avatar backgrounds, deterministic per model route / profile, plus five uniform palettes. Task cards, review findings, commander integration, template cards, profile cards, model routes, the goal hero and the header all render the character.
- **Mood + speech bubbles**: each character has idle / running / done / failed / skipped expressions; task rows and review/integration blocks show a speech bubble reflecting the state (e.g. "正在认真干活…", "搞定！", or the review verdict).
- **"My crew" roster** on the Run tab lists the capability profiles as crewmates with their role titles (小码 · 代码搭子, 阿审 · 质量把关, 小研 · 资料侦察, 文文 · 文字魔法师, 阿构 · 蓝图大脑; plus two extra looks for custom profiles).
- **Commander greeting bubble** in the hero card ("把目标告诉我，我来安排大家。") and a mini avatar beside the commander route.
- EN/ZH dictionary entries for all new strings (186/186 parity).

### Fixed
- Renamed an internal SVG helper parameter that shadowed the React `createElement` alias `h`, which caused the panel to render blank after a reload.

## [0.5.0]

### Changed
- **Pixel UI redesign ("Pixel crew command deck")**: all four tabs rebuilt on the same native React surface — pixel-art model bots (five colour palette looks hashed per model route, plus the brand-ink hero mascot), pixel progress bars per task (animated scanning cells while running, solid fill when done, red partial fill on failure), a 30-cell overall crew progress deck with live percentage and status pills, pixel mascot hero, tab icons with task/profile count badges, template cards with mini bots.
- New `PixelBot` / `PixelBar` components are pure presentational SVG/CSS (fixed 10×10 viewBox, `crispEdges`); animations respect `prefers-reduced-motion`, progress bars expose `role="progressbar"` + `aria-value*`.
- Sidebar icon and package icon updated to the matching pixel robot.
- No API, tool, slot, or state changes — this is a visual-only release on top of 0.4.0.

### Fixed
- Success/error theme tokens now use the current DSH names (`--dsw-alias-state-success-primary`, `--dsw-alias-state-error-primary`), so completed, running and failed states render in colour instead of falling back to ink.
- Deck and task palette selection uses five chromatic looks (avoiding the near-black brand ink for model identities); icon is a self-contained 36×36 SVG.
- Re-verified in the running desktop GUI (light theme): 58/58 tests, EN/ZH key parity, `node --check`.

## [0.4.0]

### Added
- **Run history**: every completed/stopped run is recorded (`history.json`, capped at `runHistoryLimit`, default 10) with status, goal, summary, and review verdict. Exposed in `crew_status`, `/state`, and the Run tab.
- **Retry failed tasks** (`crew_run retryFailed` + Run tab button): re-runs only the failed/skipped tasks of the previous run (new `runId`, `retriedFrom` link), keeping completed tasks. Rejects while a run is active or when nothing failed.
- **Plan templates** (`crew_plan op=templates` / `op=apply` + Run tab quick-entry): five ready-made plans (code-review, research-report, doc-writing, bug-fix, decision-memo) wired to the default capability profiles. New `POST /plan` route.
- **Route failure fallback** (`fallbackOnError`, default true): an executor whose assigned route is unavailable falls back to the inherited planner route exactly once (`routeFallback` marker on the task) instead of dying silently.
- Community files: `CODE_OF_CONDUCT.md`, `SECURITY.md`; `package.json` now carries repository/homepage/bugs metadata for the public GitHub release.

### Changed
- Test suite grown from 46 to 57 tests (history/retry/templates/fallback + `/templates`/`/plan` route tests); CI runs all 8 test files on Ubuntu and Windows.
- Config gained `fallbackOnError` and `runHistoryLimit` (both with `cordis.patch.yml` defaults).

## [0.3.0]

### Added
- **Executor → commander mid-task consult** (`crew_consult`): an executor that gets stuck can ask the commander model for guidance, bounded to `maxConsults` rounds (default 2, max 3). Guidance is recorded per task (`consults` / `consultLog`) and shown in the panel. Infra failures refund the attempt.
- Linux / Windows installation guide (`INSTALL.md`).
- Open-source scaffolding: `CONTRIBUTING.md`, `PUBLISHING.md`, `.github/workflows/ci.yml` (Ubuntu + Windows, Node 22), `CHANGELOG.md`.
- Workflow diagram (`docs/workflow.png`, `docs/workflow.md`).

### Changed
- Tool count is now **8** (added `crew_consult`).
- `package.json` test script uses the stub loader so the suite runs without a DSH install.

## [0.2.0]

### Added
- **In-plugin model management** (`crew_models`): add/remove model routes (base URL + API key + model list) by writing the host settings/credentials, plus model discovery. Models tab in the GUI.
- **Commander designation** (`crew_config`): choose a commander model that auto-plans (`crew_run autoPlan`) and allocates tasks to best-fit executors.
- **Review stage**: commander self-review or a designated reviewer model; verdict `pass / needs_revision / reject`; bounded repair rounds (`maxRounds`); `reject` escalates; optional commander integration. Config tab + review/integration display in the GUI.

### Fixed
- Linked-bundle activation: declare `@deepseek-ai/dsh-credentials` as an optional peer dependency.

## [0.1.0]

### Added
- Initial release: editable capability registry (strengths / avoid / reference), planner-driven task allocation, parallel executors on distinct model routes (all inherit the session preset and can read skills), durable plan/run state, native GUI panel, 5 tools.
