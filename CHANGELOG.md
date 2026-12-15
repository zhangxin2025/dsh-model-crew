# Changelog

All notable changes to `dsh-model-crew` are documented here. This project follows semantic versioning.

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