/**
 * Test-only stub for the host SDK boundary `@deepseek-ai/dsh-tools`.
 * The real `defineTool` brands/normalizes a tool definition and returns it; the
 * orchestrator/tool logic under test only relies on the definition's `name` and
 * `execute`, so an identity stub faithfully exercises that logic without pulling
 * the host's full dependency graph into standalone unit tests. No UI, DOM or
 * model results are mocked here.
 */
export const defineTool = (definition) => definition;