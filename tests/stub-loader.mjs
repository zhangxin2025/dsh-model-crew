/** Module resolve hook: map host SDK bare specifiers to test-only stubs. */
const STUBS = {
  '@deepseek-ai/dsh-tools': new URL('./stubs/dsh-tools.mjs', import.meta.url).href,
  '@deepseek-ai/dsh-credentials': new URL('./stubs/dsh-credentials.mjs', import.meta.url).href,
};
export async function resolve(specifier, context, nextResolve) {
  if (STUBS[specifier]) return { url: STUBS[specifier], shortCircuit: true };
  return nextResolve(specifier, context);
}