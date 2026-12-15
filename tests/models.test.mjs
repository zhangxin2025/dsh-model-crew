/**
 * Unit tests for in-plugin model management (lib/models.js).
 * Host settings/credentials/llm services are mocked with in-memory stores that
 * record writes; no real configuration or credentials are touched.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createModelManager, credentialNameFor, WIRE_APIS } from '../lib/models.js';

function fakeHost({ configurable = true } = {}) {
  const settingsDoc = { providers: {} };
  const mutations = [];
  const credentialStore = new Map();
  const settings = {
    describe: () => [{ ns: 'llm-pi-ai', revision: 7, value: settingsDoc }],
    mutate: async (ns, ops, revision) => {
      mutations.push({ ns, ops, revision });
      for (const op of ops) {
        const [section, name] = op.path;
        if (section !== 'providers') throw new Error('unexpected path');
        if (op.op === 'set') settingsDoc.providers[name] = op.value;
        else if (op.op === 'unset') delete settingsDoc.providers[name];
      }
      return { ok: true };
    },
  };
  const credentials = {
    set: async (ref, value) => { credentialStore.set(ref, value); },
    unset: async (ref) => { credentialStore.delete(ref); },
  };
  const discovered = [{ id: 'disc-1', name: 'Disc One', contextWindow: 8192 }, { id: 'disc-2' }];
  const ctx = {
    llm: {
      listConfigurableProviders: () => (configurable
        ? [{ provider: 'custom-a', displayName: 'Custom A', settingsNs: 'llm-pi-ai', declared: true, defaultBaseURL: 'https://a.example/v1' }]
        : []),
      listModels: async (p) => (p === 'custom-a' ? [{ id: 'ma', label: 'MA' }] : []),
      discoverModels: async (ns, req) => { assert.equal(ns, 'llm-pi-ai'); return discovered; },
    },
    get: (key) => (key === 'settings' ? settings : key === 'credentials' ? credentials : undefined),
  };
  return { ctx, settingsDoc, mutations, credentialStore, settings, credentials };
}

test('model manager availability reflects host services', () => {
  const ok = createModelManager({ ctx: fakeHost().ctx });
  assert.equal(ok.available(), true);
  const noSvc = createModelManager({ ctx: { llm: {}, get: () => undefined } });
  assert.equal(noSvc.available(), false);
  const noNs = createModelManager({ ctx: fakeHost({ configurable: false }).ctx });
  assert.equal(noNs.available(), false);
});

test('add writes provider profile + credential and never returns the key', async () => {
  const host = fakeHost();
  const mm = createModelManager({ ctx: host.ctx });
  const res = await mm.add({ provider: 'My Vendor', displayName: 'My Vendor', api: 'openai-completions', baseURL: 'https://api.vendor/v1', apiKey: 'sk-secret-123', models: ['v-model-1', { id: 'v-model-2', name: 'Two' }] });
  assert.equal(res.provider, 'my-vendor');
  assert.equal(res.settingsNs, 'llm-pi-ai');
  assert.equal(res.apiKeyEnv, credentialNameFor('my-vendor'));
  assert.equal(res.modelCount, 2);
  assert.equal(res.credentialStored, true);
  assert.ok(!('apiKey' in res));
  // profile persisted into the settings document
  const profile = host.settingsDoc.providers['my-vendor'];
  assert.equal(profile.baseURL, 'https://api.vendor/v1');
  assert.equal(profile.api, 'openai-completions');
  assert.deepEqual(profile.models.map((m) => m.id), ['v-model-1', 'v-model-2']);
  // credential stored under the conventional ref
  assert.equal(host.credentialStore.get(credentialNameFor('my-vendor')), 'sk-secret-123');
  // mutate used the descriptor revision
  assert.equal(host.mutations[0].revision, 7);
});

test('add validates provider slug, api, baseURL and models', async () => {
  const mm = createModelManager({ ctx: fakeHost().ctx });
  const base = { api: 'openai-completions', baseURL: 'https://x/v1', models: ['m'] };
  await assert.rejects(() => mm.add({ ...base, provider: '###' }), /provider id/);
  await assert.rejects(() => mm.add({ ...base, provider: 'ok', api: 'bogus' }), /api must be one of/);
  await assert.rejects(() => mm.add({ ...base, provider: 'ok', baseURL: '' }), /baseURL is required/);
  await assert.rejects(() => mm.add({ ...base, provider: 'ok', models: [] }), /at least one model/);
  assert.ok(WIRE_APIS.includes('anthropic-messages'));
});

test('list merges directory, stored profiles and advertised models', async () => {
  const host = fakeHost();
  const mm = createModelManager({ ctx: host.ctx });
  await mm.add({ provider: 'custom-a', api: 'openai-completions', baseURL: 'https://a.example/v1', apiKey: 'k', models: ['ma'] });
  const { available, settingsNs, providers } = await mm.list();
  assert.equal(available, true);
  assert.equal(settingsNs, 'llm-pi-ai');
  const entry = providers.find((p) => p.provider === 'custom-a');
  assert.equal(entry.hasCredential, true);
  assert.equal(entry.baseURL, 'https://a.example/v1');
  assert.deepEqual(entry.models, [{ id: 'ma', label: 'MA' }]);
});

test('discover forwards one-shot key and maps model metadata', async () => {
  const mm = createModelManager({ ctx: fakeHost().ctx });
  const { models } = await mm.discover({ provider: 'custom-a', baseURL: 'https://a/v1', api: 'openai-completions', apiKey: 'sk-x' });
  assert.deepEqual(models[0], { id: 'disc-1', name: 'Disc One', contextWindow: 8192 });
  assert.deepEqual(models[1], { id: 'disc-2' });
});

test('remove unsets provider and its credential; unknown route rejected', async () => {
  const host = fakeHost();
  const mm = createModelManager({ ctx: host.ctx });
  await mm.add({ provider: 'temp-route', api: 'openai-completions', baseURL: 'https://t/v1', apiKey: 'sk-t', models: ['tm'] });
  assert.ok(host.settingsDoc.providers['temp-route']);
  const res = await mm.remove({ provider: 'temp-route' });
  assert.equal(res.removed, 'temp-route');
  assert.equal(res.credentialRemoved, true);
  assert.equal(host.settingsDoc.providers['temp-route'], undefined);
  assert.equal(host.credentialStore.has(credentialNameFor('temp-route')), false);
  await assert.rejects(() => mm.remove({ provider: 'temp-route' }), /not a configured custom route/);
});

test('add without apiKey still registers route but stores no credential', async () => {
  const host = fakeHost();
  const mm = createModelManager({ ctx: host.ctx });
  const res = await mm.add({ provider: 'keyless', api: 'openai-completions', baseURL: 'https://k/v1', models: ['km'] });
  assert.equal(res.credentialStored, false);
  assert.equal(host.credentialStore.size, 0);
  assert.equal(host.settingsDoc.providers['keyless'].apiKeyEnv, credentialNameFor('keyless'));
});
