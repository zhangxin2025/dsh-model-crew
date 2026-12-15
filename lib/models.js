/**
 * In-plugin model management.
 *
 * Adds / removes / discovers model provider routes by writing the SAME host
 * configuration the Settings → Models page uses: a pi-ai provider profile in the
 * user-settings namespace plus an API-key credential. Routes added here become
 * ordinary catalog routes, so they immediately appear in ctx.llm.listProviders /
 * listModels (and therefore in the crew capability picker).
 *
 * This module never invents credentials and never returns a stored key value.
 */
import { credentialRef } from '@deepseek-ai/dsh-credentials';

/** Wire protocols a hand-declared pi-ai route may speak. */
export const WIRE_APIS = ['openai-completions', 'openai-responses', 'anthropic-messages', 'google-generative-ai'];

const PROVIDER_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

function slugProvider(input) {
  const slug = String(input ?? '').trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!PROVIDER_RE.test(slug)) throw new Error('provider id must be 1-64 lowercase letters/digits/hyphens, starting with a letter or digit');
  return slug;
}

/** Conventional credential reference name for a crew-added route. */
export function credentialNameFor(provider) {
  return `MC_${String(provider).toUpperCase().replace(/[^A-Z0-9]+/g, '_')}_KEY`;
}

export function createModelManager({ ctx }) {
  const settings = () => ctx.get('settings');
  const credentials = () => ctx.get('credentials');

  /** The pi-ai user-settings namespace (shared by every configurable route). */
  function settingsNs() {
    try {
      const list = ctx.llm?.listConfigurableProviders?.() ?? [];
      return list.find((e) => e?.settingsNs)?.settingsNs;
    } catch { return undefined; }
  }

  function available() {
    return Boolean(settings() && credentials() && settingsNs() && typeof ctx.llm?.discoverModels === 'function');
  }

  function descriptor(ns) {
    try { return (settings()?.describe?.() ?? []).find((r) => r.ns === ns); } catch { return undefined; }
  }

  /** Configured provider profiles currently stored in the settings document. */
  function storedProfiles(ns) {
    const value = descriptor(ns)?.value;
    const providers = value?.providers;
    return providers && typeof providers === 'object' ? providers : {};
  }

  async function list() {
    const ns = settingsNs();
    const directory = (() => { try { return ctx.llm?.listConfigurableProviders?.() ?? []; } catch { return []; } })();
    const stored = ns ? storedProfiles(ns) : {};
    const providers = [];
    for (const entry of directory) {
      const provider = entry.provider;
      let models = [];
      try {
        models = (await ctx.llm.listModels(provider)).map((m) => {
          const id = m.id ?? m.model ?? String(m);
          const label = m.label ?? m.displayName;
          return label ? { id, label } : { id };
        });
      } catch { /* provider may not advertise models */ }
      const profile = stored[provider];
      providers.push({
        provider,
        displayName: entry.displayName ?? provider,
        declared: Boolean(entry.declared),
        settingsNs: entry.settingsNs,
        baseURL: profile?.baseURL ?? entry.defaultBaseURL,
        api: profile?.api,
        hasCredential: Boolean(profile?.apiKeyEnv),
        models,
      });
    }
    return { available: available(), settingsNs: ns ?? null, providers };
  }

  async function discover({ provider, baseURL, api, apiKey } = {}) {
    const ns = settingsNs();
    if (!ns || typeof ctx.llm?.discoverModels !== 'function') throw new Error('model discovery is unavailable on this host (no settings/llm discovery service)');
    const request = {};
    if (provider) request.provider = String(provider);
    if (baseURL) request.baseURL = String(baseURL);
    if (api) request.api = String(api);
    if (apiKey) request.apiKey = String(apiKey); // one-shot; the host never stores it
    const models = await ctx.llm.discoverModels(ns, request);
    return { models: (models ?? []).map((m) => ({ id: m.id, ...(m.name ? { name: m.name } : {}), ...(m.contextWindow ? { contextWindow: m.contextWindow } : {}), ...(m.maxTokens ? { maxTokens: m.maxTokens } : {}) })) };
  }

  async function add(input = {}) {
    const ns = settingsNs();
    const s = settings();
    const c = credentials();
    if (!ns || !s || !c) throw new Error('model management is unavailable on this host (no settings/credentials service)');
    const provider = slugProvider(input.provider);
    const api = String(input.api ?? 'openai-completions').trim();
    if (!WIRE_APIS.includes(api)) throw new Error(`api must be one of: ${WIRE_APIS.join(', ')}`);
    const baseURL = String(input.baseURL ?? '').trim();
    if (!baseURL) throw new Error('baseURL is required for a custom provider route');
    const rawModels = Array.isArray(input.models) ? input.models : [];
    const models = rawModels
      .map((m) => (typeof m === 'string' ? { id: m } : { id: m?.id, ...(m?.name ? { name: m.name } : {}) }))
      .filter((m) => m.id && String(m.id).trim());
    if (models.length === 0) throw new Error('at least one model id is required (use discover or list them)');
    const apiKey = String(input.apiKey ?? '').trim();
    const refName = String(input.apiKeyEnv ?? '').trim() || credentialNameFor(provider);
    if (apiKey) await c.set(credentialRef(refName), apiKey);
    const profile = {
      displayName: String(input.displayName ?? provider).trim() || provider,
      api,
      baseURL,
      apiKeyEnv: refName,
      models: models.map((m) => ({ id: String(m.id).trim(), ...(m.name ? { name: String(m.name) } : {}) })),
    };
    const revision = descriptor(ns)?.revision;
    await s.mutate(ns, [{ op: 'set', path: ['providers', provider], value: profile }], revision);
    return { provider, settingsNs: ns, apiKeyEnv: refName, modelCount: models.length, credentialStored: Boolean(apiKey) };
  }

  async function remove(input = {}) {
    const ns = settingsNs();
    const s = settings();
    const c = credentials();
    if (!ns || !s) throw new Error('model management is unavailable on this host (no settings service)');
    const provider = slugProvider(input.provider);
    const profile = storedProfiles(ns)[provider];
    if (!profile) throw new Error(`provider "${provider}" is not a configured custom route`);
    const revision = descriptor(ns)?.revision;
    await s.mutate(ns, [{ op: 'unset', path: ['providers', provider] }], revision);
    let credentialRemoved = false;
    const refName = profile.apiKeyEnv;
    if (c && refName) {
      try { await c.unset(credentialRef(refName)); credentialRemoved = true; } catch { /* key may be shared or absent */ }
    }
    return { removed: provider, credentialRemoved };
  }

  return { available, list, discover, add, remove, settingsNs };
}