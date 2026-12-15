# Contributing to dsh-model-crew

Thanks for your interest! This plugin is MIT-licensed and welcomes contributions.

## Development setup

This is a plain-JavaScript DSH bundle — **no build step**. You only need Node `>= 22` to run the tests; the DSH host services are stubbed for unit tests.

```sh
git clone https://github.com/zhangxin2025/dsh-model-crew.git
cd dsh-model-crew
node --import ./tests/register-stubs.mjs --test tests/*.test.mjs
```

To try it live, install the folder as a local bundle from the DSH GUI (Plugins → Add plugin → local directory). See [INSTALL.md](./INSTALL.md).

## Project layout

- `lib/` — Host plugin (orchestrator, tools, web routes, profiles, models, prompts).
- `client.js` — Web GUI panel (React via the host module loader; no bundled deps).
- `locale/` — package metadata locales; runtime UI strings live in `client.js` (EN/ZH).
- `tests/` — unit tests; `tests/stubs/` + `register-stubs.mjs` stub host SDK boundaries.
- `docs/` — architecture (`DETAIL.md`), verification (`verification.md`), workflow diagram.

## Guidelines

- Keep the host/client contract stable; read `docs/DETAIL.md` before changing tool schemas or routes.
- Use only valid DSH theme tokens (`--dsw-alias-*`) in `client.js`; keep EN/ZH locale parity.
- Add or update tests for behavior changes; the suite must stay green (`46` tests).
- Do not commit secrets, API keys, or the workspace `.model-crew/` runtime data.
- Match the existing code style (ESM, 2-space indent, no new runtime dependencies).

## Pull requests

1. Fork and create a feature branch.
2. Make your change with tests; run the full suite.
3. Open a PR describing the change and how you verified it.

## Reporting issues

Please include your DSH version (`dsh --version`), OS, plugin version, and reproduction steps.
