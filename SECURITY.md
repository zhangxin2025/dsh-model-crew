# Security Policy

## Reporting a Vulnerability

Please report security issues **privately** instead of opening a public issue.

Create a new issue with the title `[SECURITY] <short description>` and include:

1. Which component is affected (host plugin, tools, web API, client panel).
2. Steps to reproduce.
3. Impact (what an attacker could do).
4. Whether you plan to publish details later.

We will respond as soon as possible and aim to publish a fix before public
disclosure. For embargoed coordination, mention that in the report.

## Supported versions

Only the latest release is actively maintained.

| Version | Supported |
| ------- | --------- |
| latest  | ✅        |

## What Model Crew stores and where

Model Crew stores its own state (profiles, plans, run status) as JSON files
under the workspace `.model-crew/` directory. It does **not** store API keys.

API keys are stored by DeepSeek Harness itself, through the `dsh-credentials`
service, using the same credential store as Settings → Models. Model Crew never
persists, logs, or returns key material.

## Data flows

- `crew_models add` writes the provider route to the same host settings
  namespace the Models page uses, and the API key to the host credential
  store. Neither value is ever returned by Model Crew tools or API.
- The web API requires the session owner connection (loopback) like other
  DSH plugins; it exposes plans and run status only.
- Executors are regular DSH subagents on the routes you configure. Choose
  routes and capabilities you trust; executors receive the task instructions
  and capability guidance you define.

## Report validation

Security fixes ship with regression tests under `tests/`. Please include a
test case when possible.
